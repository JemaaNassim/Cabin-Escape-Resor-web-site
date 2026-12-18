import { convertToCoreMessages, formatDataStreamPart, generateText, tool } from "ai";
import { NextRequest } from "next/server";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import { buildSystemPrompt } from "../../chatbot/lib/data";
import { buildFallbackReply } from "../../_lib/chat-fallback";
import { auth } from "../../_lib/auth";
import { getClientKey, rateLimit } from "../../_lib/rate-limit";
import {
  cancelReservation,
  checkAllCabins,
  checkAvailability,
  createReservation,
  estimatePrice,
  getCabinDetails,
  getMyReservations,
  getServices,
  listCabins,
  updateReservation,
} from "../../_lib/chat-tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const apiKey = process.env.GOOGLE_API_KEY;
const model = process.env.GOOGLE_MODEL || "gemini-3.5-flash";

const google = createGoogleGenerativeAI({ apiKey });

function textDataStreamResponse(text) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(formatDataStreamPart("text", text)));
      controller.enqueue(
        encoder.encode(
          formatDataStreamPart("finish_message", { finishReason: "stop" })
        )
      );
      controller.close();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

const tools = {
  listCabins: tool({
    description:
      "Liste toutes les cabanes avec leur ID, capacité, tarif par nuit et description courte. À utiliser pour toute question générale sur les cabanes ou les prix. UTILISE AUSSI cet outil AVANT checkAvailability quand le client demande des dispos pour plusieurs cabanes ou pour une période nommée sans préciser la cabane.",
    parameters: z.object({}),
    execute: async () => listCabins(),
  }),

  getCabinDetails: tool({
    description:
      "Retourne les détails complets d’une cabane (capacité, tarif, équipements). Nécessite l’ID numérique de la cabane.",
    parameters: z.object({
      cabinId: z.coerce.number().describe("ID numérique de la cabane"),
    }),
    execute: async ({ cabinId }) => getCabinDetails({ cabinId }),
  }),

  getServices: tool({
    description:
      "Retourne les services proposés (petit-déjeuner, baby-sitting, transfert VIP) avec leurs prix exacts et les règles de séjour.",
    parameters: z.object({}),
    execute: async () => getServices(),
  }),

  checkAvailability: tool({
    description:
      "Vérifie si UNE cabane précise est disponible entre deux dates. Utilise checkAllCabins quand le client ne précise pas de cabane. Les dates doivent être au format YYYY-MM-DD.",
    parameters: z.object({
      cabinId: z.coerce.number().describe("ID numérique de la cabane"),
      startDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .describe("Date d'arrivée au format YYYY-MM-DD"),
      endDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .describe("Date de départ au format YYYY-MM-DD"),
    }),
    execute: async ({ cabinId, startDate, endDate }) =>
      checkAvailability({ cabinId, startDate, endDate }),
  }),

  checkAllCabins: tool({
    description:
      "Vérifie en une seule fois la disponibilité de TOUTES les cabanes entre deux dates et renvoie qui est libre ou non. À utiliser en priorité pour toute question de disponibilités sans cabane nommée, y compris les périodes nommées (réveillon, Noël, nouvel an). Convertis d'abord la période en dates YYYY-MM-DD.",
    parameters: z.object({
      startDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .describe("Date d'arrivée au format YYYY-MM-DD"),
      endDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .describe("Date de départ au format YYYY-MM-DD"),
    }),
    execute: async ({ startDate, endDate }) =>
      checkAllCabins({ startDate, endDate }),
  }),

  estimatePrice: tool({
    description:
      "Calcule le prix total d’un séjour (cabane + services) sans créer de réservation. Utile pour répondre aux questions de budget.",
    parameters: z.object({
      cabinId: z.coerce.number(),
      numNights: z.coerce.number().min(1),
      numGuests: z.coerce.number().min(1).default(1),
      breakfast: z.boolean().default(false),
      babysittingNights: z.coerce.number().min(0).default(0),
      transfer: z.boolean().default(false),
    }),
    execute: async (args) =>
      estimatePrice({
        cabinId: args.cabinId,
        numNights: args.numNights,
        numGuests: args.numGuests ?? 1,
        breakfast: args.breakfast ?? false,
        babysittingNights: args.babysittingNights ?? 0,
        transfer: args.transfer ?? false,
      }),
  }),

  getMyReservations: tool({
    description:
      "Liste les réservations du client connecté avec dates, cabane, total et statut de paiement. Renvoie authenticated=false si le client n’est pas connecté.",
    parameters: z.object({}),
    execute: async () => getMyReservations(),
  }),

  createReservation: tool({
    description:
      "Crée une réservation pour le client connecté. N’appelle cet outil qu’après confirmation explicite du client. Ne gère aucun paiement.",
    parameters: z.object({
      cabinId: z.coerce.number(),
      startDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .describe("Arrivée YYYY-MM-DD"),
      endDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .describe("Départ YYYY-MM-DD"),
      numGuests: z.coerce.number().min(1),
      observations: z
        .string()
        .max(700)
        .optional()
        .describe("Demandes particulières du client"),
      breakfast: z.boolean().default(false),
      babysittingNights: z.coerce.number().min(0).default(0),
      transfer: z.boolean().default(false),
    }),
    execute: async (args) =>
      createReservation({
        cabinId: args.cabinId,
        startDate: args.startDate,
        endDate: args.endDate,
        numGuests: args.numGuests,
        observations: args.observations ?? "",
        breakfast: args.breakfast ?? false,
        babysittingNights: args.babysittingNights ?? 0,
        transfer: args.transfer ?? false,
      }),
  }),

  updateReservation: tool({
    description:
      "Modifie une réservation future du client connecté : dates d’arrivée/départ, nombre de voyageurs et/ou demandes particulières. Vérifie la disponibilité et recalcule le prix automatiquement. Récapitule le changement et demande confirmation explicite avant d’appeler l’outil.",
    parameters: z.object({
      bookingId: z.coerce.number(),
      startDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .optional()
        .describe("Nouvelle date d’arrivée YYYY-MM-DD (optionnel)"),
      endDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .optional()
        .describe("Nouvelle date de départ YYYY-MM-DD (optionnel)"),
      numGuests: z.coerce.number().min(1).optional(),
      observations: z.string().max(1000).optional(),
    }),
    execute: async (args) =>
      updateReservation({
        bookingId: args.bookingId,
        startDate: args.startDate,
        endDate: args.endDate,
        numGuests: args.numGuests,
        observations: args.observations,
      }),
  }),

  cancelReservation: tool({
    description:
      "Annule une réservation future du client connecté. Demande toujours confirmation avant d’appeler l’outil.",
    parameters: z.object({
      bookingId: z.coerce.number(),
    }),
    execute: async ({ bookingId }) => cancelReservation({ bookingId }),
  }),
};

const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.union([
          z.string().min(1).max(4000),
          z.array(z.unknown()).max(20),
        ]),
      })
    )
    .min(1, "Aucun message fourni.")
    .max(30, "Trop de messages dans la conversation."),
});

function normalizeContent(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((part) => {
      if (typeof part === "string") return part;
      if (part && typeof part === "object" && "text" in part) {
        return String(part.text ?? "");
      }
      return "";
    })
    .filter(Boolean)
    .join("\n")
    .slice(0, 4000);
}

export async function POST(request: NextRequest) {
  const clientKey = getClientKey(request);
  const limit = rateLimit(`chat:${clientKey}`, {
    limit: 20,
    windowMs: 60_000,
  });

  if (!limit.allowed) {
    return Response.json(
      { error: "Trop de messages envoyés. Réessayez dans quelques instants." },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfter),
          "X-RateLimit-Limit": "20",
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  if (rawBody.length > 64_000) {
    return Response.json({ error: "Requête trop volumineuse." }, { status: 413 });
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return Response.json(
      { error: first?.message || "Requête invalide." },
      { status: 400 }
    );
  }

  const messages = parsed.data.messages.map((message) => ({
    role: message.role,
    content: normalizeContent(message.content),
  }));

  const totalChars = messages.reduce((sum, m) => sum + m.content.length, 0);
  if (totalChars > 16_000) {
    return Response.json(
      { error: "Conversation trop longue. Démarrez une nouvelle discussion." },
      { status: 413 }
    );
  }

  const geminiReady = Boolean(apiKey);

  if (!geminiReady) {
    const reply = await buildFallbackReply(messages);
    return textDataStreamResponse(reply);
  }

  let session = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }

  const system = await buildSystemPrompt({ user: session?.user });

  try {
    // Gemini 3 exige un « thought_signature » sur les continuations de
    // function-call, que le SDK actuel ne renvoie pas. On boucle donc
    // nous-mêmes : le modèle choisit les outils, on les exécute, puis on lui
    // transmet les résultats sous forme de texte. Le modèle reste maître de
    // la conversation et de la réponse finale.
    let workingMessages = convertToCoreMessages(messages);
    let text = "";

    for (let step = 0; step < 5; step += 1) {
      const result = await generateText({
        model: google(model),
        system,
        messages: workingMessages,
        tools,
        temperature: 0.4,
        maxRetries: 1,
        abortSignal: AbortSignal.timeout(45000),
      });

      const calls = result.toolCalls || [];

      if (!calls.length) {
        text = (result.text || "").trim();
        break;
      }

      const results = [];

      for (const call of calls) {
        const selected = tools[call.toolName] as any;
        let output;

        try {
          output = selected?.execute
            ? await selected.execute(call.args, {
                toolCallId: call.toolCallId,
                messages: workingMessages,
              })
            : { error: `Outil inconnu : ${call.toolName}` };
        } catch (toolError) {
          console.error("Chat tool error:", toolError);
          output = { error: "L’outil a échoué. Réessaie ou réponds sans ces données." };
        }

        results.push({
          tool: call.toolName,
          args: call.args,
          result: output,
        });
      }

      workingMessages = [
        ...workingMessages,
        {
          role: "user",
          content: [
            "Résultats réels des outils (à utiliser pour répondre au client) :",
            JSON.stringify(results, null, 2),
            "",
            "Réponds maintenant au client de façon concise, dans sa langue, avec ces données. N’invente rien.",
          ].join("\n"),
        },
      ];
    }

    if (!text) {
      const reply = await buildFallbackReply(messages);
      return textDataStreamResponse(reply);
    }

    return textDataStreamResponse(text);
  } catch (error) {
    console.error("Chat provider error:", error);
    const reply = await buildFallbackReply(messages);
    return textDataStreamResponse(reply);
  }
}
