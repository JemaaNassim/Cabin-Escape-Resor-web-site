import { format } from "date-fns";
import { enUS, fr } from "date-fns/locale";
import {
  cancelReservation,
  checkAvailability,
  createReservation,
  estimatePrice,
  getMyReservations,
  getServices,
  listCabins,
  updateReservation,
} from "./chat-tools";

const LOCALES = { fr, en: enUS };

const MONTHS = {
  janvier: 0,
  january: 0,
  fevrier: 1,
  février: 1,
  february: 1,
  mars: 2,
  march: 2,
  avril: 3,
  april: 3,
  mai: 4,
  may: 4,
  juin: 5,
  june: 5,
  juillet: 6,
  july: 6,
  aout: 7,
  août: 7,
  august: 7,
  septembre: 8,
  september: 8,
  octobre: 9,
  october: 9,
  novembre: 10,
  november: 10,
  decembre: 11,
  décembre: 11,
  december: 11,
};

const FRENCH_RE =
  /[àâçéèêëîïôûùüÿœ]|\b(je|tu|nous|vous|le|la|les|un|une|des|du|de|et|pour|avec|nuits?|voyageurs?|cabanes?|bonjour|bonsoir|salut|merci|oui|non|réserver|reserver|disponible|prix|tarif|petit|déjeuner|dejeuner|annuler|mes|réservations|combien|quel|quelle|souhaite|voudrais|aimerais)\b/i;

const ENGLISH_RE =
  /\b(hello|hi|hey|thanks|thank|please|the|my|i|want|would|like|book|booking|reserve|reservation|available|availability|price|prices|cost|how|much|night|nights|guest|guests|people|persons|cabin|cabins|service|services|breakfast|babysitting|transfer|yes|check|from|to|for|with|can|could|do|we|is|are|tell|me|about|show|looking|stay)\b/i;

const normalize = (value = "") =>
  value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const money = (value) => `$${Math.round(Number(value) || 0)}`;

const iso = (date) => format(date, "yyyy-MM-dd");

function detectLanguage(text) {
  if (FRENCH_RE.test(text)) return "fr";
  if (ENGLISH_RE.test(text)) return "en";
  return "fr";
}

const labelDate = (value, lang = "fr", pattern = "dd MMM yyyy") => {
  try {
    return format(new Date(value), pattern, {
      locale: LOCALES[lang] || fr,
    });
  } catch {
    return String(value);
  }
};

function isConfirmation(text) {
  return /^(oui|yes|ok|okay|sure|d'accord|daccord|confirme|je confirme|i confirm|valide|je valide|c'est bon|parfait|perfect|go ahead|do it)\b/i.test(
    text.trim()
  );
}

function markerFor(action, payload) {
  return `<!--action:${action}:${encodeURIComponent(
    JSON.stringify(payload)
  )}-->`;
}

function parseMarker(text) {
  const match = text.match(/<!--action:(create|cancel|update):([^>]*)-->/);
  if (!match) return null;

  try {
    return {
      action: match[1],
      payload: JSON.parse(decodeURIComponent(match[2])),
    };
  } catch {
    return null;
  }
}

function extractGuests(text) {
  const match = normalize(text).match(
    /(\d{1,2})\s*(?:personnes?|voyageurs?|guests?|people|persons?|adultes?|adults?|pers\.?)/
  );
  if (match) return Number(match[1]);

  const simple = normalize(text).match(/\b(\d{1,2})\s*(?:p\b|adultes?\b|adults?\b)/);
  return simple ? Number(simple[1]) : 1;
}

function extractDates(text) {
  const value = text.toLowerCase();
  const now = new Date();
  const currentYear = now.getFullYear();
  const nextYear = currentYear + 1;

  // 0) Jours fériés / périodes spéciales : réveillon, noël, nouvel an, etc.
  const holidayMatch = value.match(
    /(?:pour\s+)?(?:le\s+)?(reveillon|réveillon|jour de l'an|nouvel an|new year|new year'?s? eve|noel|noël|christmas|saint sylvestre|saint-sylvestre)/
  );
  if (holidayMatch) {
    const holiday = holidayMatch[1];
    if (
      /reveillon|réveillon|jour de l'an|nouvel an|new year|new year'?s? eve|saint sylvestre|saint-sylvestre/.test(
        holiday
      )
    ) {
      // Réveillon = 31 déc au 1er jan (1 nuit minimum, souvent 2-3 nuits)
      return [
        iso(new Date(currentYear, 11, 31, 12)), // 31 déc
        iso(new Date(nextYear, 0, 2, 12)), // 2 jan (inclut 31 déc et 1er jan)
      ];
    }
    if (/noel|noël|christmas/.test(holiday)) {
      // Noël = 24-25 déc (souvent 24 au 26)
      return [
        iso(new Date(currentYear, 11, 24, 12)), // 24 déc
        iso(new Date(currentYear, 11, 26, 12)), // 26 déc
      ];
    }
  }

  // 1) Format ISO : 2026-12-20
  const isoDates = [...value.matchAll(/\b(20\d{2})-(\d{2})-(\d{2})\b/g)].map(
    (match) => new Date(`${match[1]}-${match[2]}-${match[3]}T12:00:00`)
  );
  if (isoDates.length >= 2) return isoDates.slice(0, 2).map(iso);

  // 2) « du 20 au 25 décembre 2026 » / "20 to 25 December 2026"
  const rangeMonth = value.match(
    /(?:(?:du|from)\s+)?(\d{1,2})(?:er|st|nd|rd|th)?\s+(?:au|to|until|through|-)\s+(\d{1,2})(?:er|st|nd|rd|th)?\s+([a-zéûôà]+)\s*(20\d{2})?/
  );
  if (rangeMonth && MONTHS[rangeMonth[3]] !== undefined) {
    const year = rangeMonth[4]
      ? Number(rangeMonth[4])
      : new Date().getFullYear();
    const month = MONTHS[rangeMonth[3]];
    return [
      iso(new Date(year, month, Number(rangeMonth[1]), 12)),
      iso(new Date(year, month, Number(rangeMonth[2]), 12)),
    ];
  }

  // 2 bis) "December 20 to 25, 2026"
  const monthRange = value.match(
    /([a-zéûôà]+)\s+(\d{1,2})(?:st|nd|rd|th)?\s*(?:to|until|through|-)\s*(\d{1,2})(?:st|nd|rd|th)?,?\s*(20\d{2})?/
  );
  if (monthRange && MONTHS[monthRange[1]] !== undefined) {
    const year = monthRange[4]
      ? Number(monthRange[4])
      : new Date().getFullYear();
    const month = MONTHS[monthRange[1]];
    return [
      iso(new Date(year, month, Number(monthRange[2]), 12)),
      iso(new Date(year, month, Number(monthRange[3]), 12)),
    ];
  }

  // 3) Format dd/mm/yyyy ou dd-mm-yyyy
  const slashDates = [
    ...value.matchAll(/\b(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2})\b/g),
  ].map(
    (match) =>
      new Date(
        Number(match[3]),
        Number(match[2]) - 1,
        Number(match[1]),
        12
      )
  );
  if (slashDates.length >= 2) return slashDates.slice(0, 2).map(iso);

  // 4) « 20 décembre 2026 » / "December 20, 2026" (deux occurrences)
  const monthDates = [
    ...value.matchAll(
      /(\d{1,2})(?:er|st|nd|rd|th)?\s+(janvier|january|fevrier|février|february|mars|march|avril|april|mai|may|juin|june|juillet|july|aout|août|august|septembre|september|octobre|october|novembre|november|decembre|décembre|december)\s*,?\s*(20\d{2})?/g
    ),
  ].map((match) => {
    const year = match[3] ? Number(match[3]) : new Date().getFullYear();
    return new Date(year, MONTHS[match[2]], Number(match[1]), 12);
  });
  const monthFirstDates = [
    ...value.matchAll(
      /(janvier|january|fevrier|février|february|mars|march|avril|april|mai|may|juin|june|juillet|july|aout|août|august|septembre|september|octobre|october|novembre|november|decembre|décembre|december)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s*(20\d{2})?/g
    ),
  ].map((match) => {
    const year = match[3] ? Number(match[3]) : new Date().getFullYear();
    return new Date(year, MONTHS[match[1]], Number(match[2]), 12);
  });

  const allMonthDates = [...monthDates, ...monthFirstDates].sort(
    (a, b) => a - b
  );
  if (allMonthDates.length >= 2)
    return allMonthDates.slice(0, 2).map(iso);

  if (slashDates.length === 1 && allMonthDates.length === 1) {
    return [iso(slashDates[0]), iso(allMonthDates[0])];
  }

  return [];
}

function findCabin(text, cabins) {
  const haystack = normalize(text);

  const byName = cabins.find((cabin) =>
    haystack.includes(normalize(cabin.name))
  );
  if (byName) return byName;

  const idMatch = text.match(/(?:#|n°|num[eé]ro|cabane|cabin)\s*(\d{2,})/i);
  if (idMatch) {
    return cabins.find((cabin) => String(cabin.id) === idMatch[1]) || null;
  }

  return null;
}

function cabinLines(cabins, lang) {
  return cabins
    .map(
      (cabin) =>
        lang === "en"
          ? `- **${cabin.name}** · up to ${cabin.maxCapacity} guests · ${money(
              cabin.pricePerNight
            )}/night`
          : `- **${cabin.name}** · ${cabin.maxCapacity} voyageurs · ${money(
              cabin.pricePerNight
            )}/nuit`
    )
    .join("\n");
}

function serviceLabel(name, lang) {
  if (lang !== "en") return name;
  if (/petit/i.test(name)) return "Breakfast";
  if (/baby/i.test(name)) return "Babysitting";
  if (/transfert/i.test(name)) return "VIP airport transfer";
  return name;
}

function serviceUnit(unit, lang) {
  if (lang !== "en") return unit;
  return unit
    .replace("par personne et par jour", "per person per day")
    .replace("par nuit", "per night")
    .replace("par trajet", "per trip");
}

async function handleReservation(messages, cabins, lang) {
  const en = lang === "en";
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const lastAssistant =
    [...messages].reverse().find((m) => m.role === "assistant")?.content || "";
  const text = lastUser?.content || "";
  const pending = parseMarker(lastAssistant);

  if (isConfirmation(text) && pending) {
    if (pending.action === "cancel") {
      const result = await cancelReservation({
        bookingId: pending.payload.bookingId,
      });
      if (!result.success) return `❌ ${result.message}`;
      return en
        ? `✅ Reservation cancelled. Your booking list is up to date: [My reservations](/account/reservations).`
        : `✅ Réservation annulée. Votre espace client est à jour : [Mes réservations](/account/reservations).`;
    }

    if (pending.action === "create") {
      const result = await createReservation(pending.payload);

      if (!result.success) {
        if (result.authRequired) {
          return en
            ? "🔐 Please sign in first: [Sign in](/login). Once you’re connected, I’ll complete your booking in a few seconds."
            : "🔐 Pour réserver, connectez-vous d’abord : [Se connecter](/login). Une fois connecté, je finalise votre réservation en quelques secondes.";
        }
        return `❌ ${result.message}`;
      }

      return en
        ? [
            "✅ **Your booking is confirmed!**",
            "",
            `- Cabin: **${result.cabin}**`,
            `- Dates: **${labelDate(result.startDate, "en")}** → **${labelDate(
              result.endDate,
              "en"
            )}**`,
            `- Duration: **${result.numNights} nights**`,
            `- Guests: **${result.numGuests}**`,
            `- Total: **${money(result.totalPrice)}**`,
            "",
            `Booking **#${result.bookingId}** is saved with the status “pending payment”.`,
            `To pay, open [My reservations](/account/reservations) and click **Pay**. Payment is handled only on the secure Stripe page.`,
          ].join("\n")
        : [
            "✅ **Votre réservation est confirmée !**",
            "",
            `- Cabane : **${result.cabin}**`,
            `- Dates : du **${labelDate(result.startDate)}** au **${labelDate(
              result.endDate
            )}**`,
            `- Durée : **${result.numNights} nuits**`,
            `- Voyageurs : **${result.numGuests}**`,
            `- Total : **${money(result.totalPrice)}**`,
            "",
            `Réservation **#${result.bookingId}** enregistrée avec le statut « en attente de paiement ».`,
            `Pour régler, ouvrez [Mes réservations](/account/reservations) et cliquez sur **Payer**. Le paiement se fait uniquement sur la page Stripe sécurisée.`,
          ].join("\n");
    }
  }

  const cabin = findCabin(text, cabins);
  const dates = extractDates(text);
  const guests = extractGuests(text);

  if (!cabin) {
    return [
      en
        ? "With pleasure! To book, tell me which cabin you’d like and your dates."
        : "Avec plaisir ! Pour réserver, indiquez-moi la cabane souhaitée et vos dates.",
      "",
      cabinLines(cabins, lang),
      "",
      en
        ? "For example: “I’d like AquaLodge from 20 to 25 December 2026 for 4 guests”."
        : "Par exemple : « Je voudrais l’AquaLodge du 20 au 25 décembre 2026 pour 4 personnes ».",
    ].join("\n");
  }

  if (dates.length < 2) {
    return en
      ? `Great choice — the **${cabin.name}** welcomes up to ${cabin.maxCapacity} guests. What are your check-in and check-out dates? (for example: 20 to 25 December 2026)`
      : `Très bon choix, la **${cabin.name}** est parfaite pour ${cabin.maxCapacity} voyageurs. Quelles sont vos dates d’arrivée et de départ ? (par exemple : du 20 au 25 décembre 2026)`;
  }

  const [startDate, endDate] = dates;

  const availability = await checkAvailability({
    cabinId: cabin.id,
    startDate,
    endDate,
  });

  if (!availability.available) {
    return [
      en
        ? `❌ **${cabin.name}** is not available from ${labelDate(
            startDate,
            "en"
          )} to ${labelDate(endDate, "en")}.`
        : `❌ **${cabin.name}** n’est pas disponible du ${labelDate(
            startDate
          )} au ${labelDate(endDate)}.`,
      availability.conflicts?.length
        ? en
          ? `\nAlready booked: ${availability.conflicts
              .map(
                (conflict) =>
                  `${labelDate(conflict.from, "en")} → ${labelDate(
                    conflict.to,
                    "en"
                  )}`
              )
              .join(", ")}.`
          : `\nCréneaux déjà réservés : ${availability.conflicts
              .map(
                (conflict) =>
                  `du ${labelDate(conflict.from)} au ${labelDate(conflict.to)}`
              )
              .join(", ")}.`
        : "",
      "",
      en
        ? "Would you like to try other dates or another cabin? I can also check every cabin for the same dates."
        : "Souhaitez-vous essayer d’autres dates ou une autre cabane ? Je peux aussi vérifier toutes les cabanes sur ces dates.",
    ].join("\n");
  }

  const breakfast = /petit[- ]?dejeuner|petit[- ]?déjeuner|breakfast/.test(
    normalize(text)
  );
  const transfer = /transfert|navette|aeroport|aéroport|airport|transfer/.test(
    normalize(text)
  );
  const babysittingNights = /baby[- ]?sitting/.test(normalize(text)) ? 1 : 0;

  const estimate = await estimatePrice({
    cabinId: cabin.id,
    numNights: availability.numNights,
    numGuests: guests,
    breakfast,
    babysittingNights,
    transfer,
  });

  const payload = {
    cabinId: cabin.id,
    startDate,
    endDate,
    numGuests: guests,
    breakfast,
    babysittingNights,
    transfer,
    observations: "",
  };

  return [
    en
      ? `✅ **${cabin.name}** is available from ${labelDate(
          startDate,
          "en"
        )} to ${labelDate(endDate, "en")} (${availability.numNights} nights).`
      : `✅ **${cabin.name}** est disponible du ${labelDate(
          startDate
        )} au ${labelDate(endDate)} (${availability.numNights} nuits).`,
    "",
    en
      ? `- Guests: **${guests}**`
      : `- Voyageurs : **${guests}**`,
    en
      ? `- Rate: **${money(estimate.nightlyRate)}/night**`
      : `- Tarif : **${money(estimate.nightlyRate)}/nuit**`,
    breakfast
      ? en
        ? "- Breakfast included in the estimate"
        : "- Petit-déjeuner inclus dans l’estimation"
      : null,
    transfer
      ? en
        ? "- VIP transfer included in the estimate"
        : "- Transfert VIP inclus dans l’estimation"
      : null,
    babysittingNights
      ? en
        ? "- Babysitting (1 night) included in the estimate"
        : "- Baby-sitting (1 nuit) inclus dans l’estimation"
      : null,
    en
      ? `- **Estimated total: ${money(estimate.total)}**`
      : `- **Total estimé : ${money(estimate.total)}**`,
    "",
    en
      ? `Shall I book the **${cabin.name}** for ${guests} guest${
          guests > 1 ? "s" : ""
        } on these dates? Reply “yes” to confirm.`
      : `Confirmez-vous la réservation de la **${cabin.name}** pour ${guests} voyageur${
          guests > 1 ? "s" : ""
        } à ces dates ? Répondez « oui, je confirme » pour l’enregistrer.`,
    markerFor("create", payload),
  ]
    .filter(Boolean)
    .join("\n");
}

async function handleCancel(messages, lang) {
  const en = lang === "en";
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const lastAssistant =
    [...messages].reverse().find((m) => m.role === "assistant")?.content || "";
  const text = lastUser?.content || "";
  const pending = parseMarker(lastAssistant);

  if (isConfirmation(text) && pending?.action === "cancel") {
    const result = await cancelReservation({
      bookingId: pending.payload.bookingId,
    });
    if (!result.success) return `❌ ${result.message}`;
    return en
      ? `✅ Reservation cancelled. [My reservations](/account/reservations)`
      : `✅ Réservation annulée. [Mes réservations](/account/reservations)`;
  }

  const reservations = await getMyReservations();

  if (!reservations.authenticated) {
    return en
      ? "🔐 Please sign in to view or cancel a reservation: [Sign in](/login). I’ll take care of the rest."
      : "🔐 Pour consulter ou annuler une réservation, connectez-vous d’abord : [Se connecter](/login). Je pourrai ensuite m’en occuper pour vous.";
  }

  const bookingIdMatch = text.match(/#?\s*(\d{3,})/);
  const bookingId = bookingIdMatch ? Number(bookingIdMatch[1]) : null;
  const booking = (reservations.reservations || []).find(
    (item) => item.id === bookingId
  );

  if (!booking) {
    if (!reservations.reservations?.length) {
      return en
        ? "You have no reservations yet. Would you like to explore our cabins? [See the cabins](/cabins)"
        : "Vous n’avez aucune réservation enregistrée pour le moment. Souhaitez-vous découvrir nos cabanes ? [Voir les cabanes](/cabins)";
    }

    return [
      en
        ? "Here are your reservations. Tell me the number of the one to cancel:"
        : "Voici vos réservations. Indiquez le numéro de celle à annuler :",
      "",
      ...reservations.reservations.map(
        (item) =>
          `- **#${item.id} · ${item.cabin}** — ${item.startDateLabel} → ${
            item.endDateLabel
          } · ${money(item.totalPrice)} · ${
            item.isPast ? (en ? "past" : "passée") : en ? "upcoming" : "à venir"
          }`
      ),
    ].join("\n");
  }

  if (booking.isPast) {
    return en
      ? `Reservation **#${booking.id}** is in the past and can no longer be cancelled.`
      : `La réservation **#${booking.id}** est déjà passée : elle ne peut plus être annulée.`;
  }

  return [
    en
      ? `Would you like to cancel reservation **#${booking.id} · ${booking.cabin}** from ${booking.startDateLabel} to ${booking.endDateLabel} (${money(
          booking.totalPrice
        )})?`
      : `Vous souhaitez annuler la réservation **#${booking.id} · ${booking.cabin}** du ${booking.startDateLabel} au ${booking.endDateLabel} (${money(
          booking.totalPrice
        )}) ?`,
    "",
    en
      ? "Reply “yes” to cancel it permanently."
      : "Répondez « oui, je confirme » pour annuler définitivement.",
    markerFor("cancel", { bookingId: booking.id }),
  ].join("\n");
}

async function handleUpdate(messages, cabins, lang) {
  const en = lang === "en";
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const lastAssistant =
    [...messages].reverse().find((m) => m.role === "assistant")?.content || "";
  const text = lastUser?.content || "";
  const pending = parseMarker(lastAssistant);

  if (isConfirmation(text) && pending?.action === "update") {
    const result = await updateReservation(pending.payload);

    if (!result.success) {
      if (result.authRequired) {
        return en
          ? "🔐 Please sign in first: [Sign in](/login)."
          : "🔐 Connectez-vous d’abord : [Se connecter](/login).";
      }
      return `❌ ${result.message}`;
    }

    return [
      en ? "✅ **Reservation updated!**" : "✅ **Réservation modifiée !**",
      "",
      `- ${en ? "Cabin" : "Cabane"} : **${
        pending.payload.cabinName || ""
      }**`,
      `- ${en ? "Dates" : "Dates"} : ${labelDate(
        result.startDate,
        lang
      )} → ${labelDate(result.endDate, lang)}`,
      `- ${en ? "Nights" : "Nuits"} : **${result.numNights}**`,
      `- ${en ? "Guests" : "Voyageurs"} : **${result.numGuests}**`,
      `- ${en ? "New total" : "Nouveau total"} : **${money(
        result.totalPrice
      )}**`,
      "",
      en
        ? `Booking **#${result.bookingId}** is up to date. [My reservations](/account/reservations)`
        : `Réservation **#${result.bookingId}** à jour. [Mes réservations](/account/reservations)`,
    ].join("\n");
  }

  const reservations = await getMyReservations();

  if (!reservations.authenticated) {
    return en
      ? "🔐 Please sign in to change a reservation: [Sign in](/login)."
      : "🔐 Connectez-vous pour modifier une réservation : [Se connecter](/login).";
  }

  const list = reservations.reservations || [];

  if (!list.length) {
    return en
      ? "You have no reservations to change. [See the cabins](/cabins)"
      : "Vous n’avez aucune réservation à modifier. [Voir les cabanes](/cabins)";
  }

  const bookingIdMatch = text.match(/#?\s*(\d{3,})/);
  const namedCabin = findCabin(text, cabins);
  const booking =
    list.find((item) => item.id === Number(bookingIdMatch?.[1])) ||
    (namedCabin
      ? list.find((item) => item.cabin === namedCabin.name && !item.isPast)
      : null);

  if (!booking) {
    return [
      en
        ? "Which reservation would you like to change? Here are yours:"
        : "Quelle réservation souhaitez-vous modifier ? Voici les vôtres :",
      "",
      ...list.map(
        (item) =>
          `- **#${item.id} · ${item.cabin}** — ${item.startDateLabel} → ${
            item.endDateLabel
          } · ${item.numGuests} ${
            en ? "guest(s)" : "voyageur(s)"
          }${item.isPast ? (en ? " · past" : " · passée") : ""}`
      ),
      "",
      en
        ? "Give me the number and the new dates or number of guests."
        : "Donnez-moi le numéro et les nouvelles dates ou le nombre de voyageurs.",
    ].join("\n");
  }

  if (booking.isPast) {
    return en
      ? `Reservation **#${booking.id}** is in the past and can’t be changed.`
      : `La réservation **#${booking.id}** est passée et ne peut plus être modifiée.`;
  }

  const dates = extractDates(text);
  const guestsExplicit = normalize(text).match(
    /(\d{1,2})\s*(?:personnes?|voyageurs?|guests?|people|persons?|adultes?|adults?)/
  );

  if (dates.length < 2 && !guestsExplicit) {
    return [
      en
        ? `You’d like to change reservation **#${booking.id} · ${booking.cabin}** (${booking.startDateLabel} → ${booking.endDateLabel}, ${booking.numGuests} guests).`
        : `Vous souhaitez modifier la réservation **#${booking.id} · ${booking.cabin}** (${booking.startDateLabel} → ${booking.endDateLabel}, ${booking.numGuests} voyageurs).`,
      "",
      en
        ? "Tell me the new dates (e.g. 20 to 25 December 2026) or the new number of guests."
        : "Indiquez-moi les nouvelles dates (ex. du 20 au 25 décembre 2026) ou le nouveau nombre de voyageurs.",
    ].join("\n");
  }

  const newGuests = guestsExplicit
    ? Number(guestsExplicit[1])
    : booking.numGuests;

  let startDate = booking.startDate;
  let endDate = booking.endDate;
  let numNights = booking.numNights;

  if (dates.length >= 2) {
    [startDate, endDate] = dates;
    const availability = await checkAvailability({
      cabinId: cabins.find((c) => c.name === booking.cabin)?.id,
      startDate,
      endDate,
      ignoreBookingId: booking.id,
    });

    if (availability.available === false) {
      return en
        ? `❌ These new dates aren’t available: ${availability.message || availability.reason || ""}`
        : `❌ Ces nouvelles dates ne sont pas disponibles : ${
            availability.message || availability.reason || ""
          }`;
    }

    numNights = availability.numNights;
  }

  const cabin = cabins.find((item) => item.name === booking.cabin);
  const estimate = cabin
    ? await estimatePrice({
        cabinId: cabin.id,
        numNights,
        numGuests: newGuests,
        breakfast: false,
        transfer: false,
      })
    : null;

  const payload = {
    bookingId: booking.id,
    startDate: dates.length >= 2 ? startDate : null,
    endDate: dates.length >= 2 ? endDate : null,
    numGuests: guestsExplicit ? newGuests : undefined,
  };

  return [
    en
      ? `Here is the change for reservation **#${booking.id} · ${booking.cabin}**:`
      : `Voici la modification de la réservation **#${booking.id} · ${booking.cabin}** :`,
    "",
    `- ${en ? "Dates" : "Dates"} : ${labelDate(startDate, lang)} → ${labelDate(
      endDate,
      lang
    )} (${numNights} ${en ? "nights" : "nuits"})`,
    `- ${en ? "Guests" : "Voyageurs"} : **${newGuests}**`,
    estimate ? `- ${en ? "New total" : "Nouveau total"} : **${money(estimate.total)}**` : null,
    "",
    en
      ? "Reply “yes” to apply this change."
      : "Répondez « oui, je confirme » pour appliquer la modification.",
    markerFor("update", { ...payload, cabinName: booking.cabin }),
  ]
    .filter(Boolean)
    .join("\n");
}

async function handleAvailability(text, cabins, lang) {
  const en = lang === "en";
  const dates = extractDates(text);

  if (dates.length < 2) {
    return en
      ? "Tell me your check-in and check-out dates (for example: 20 to 25 December 2026) and I’ll check live availability."
      : "Indiquez-moi vos dates d’arrivée et de départ (par exemple : du 20 au 25 décembre 2026) et je vérifie les disponibilités en direct.";
  }

  const [startDate, endDate] = dates;
  const cabin = findCabin(text, cabins);

  if (cabin) {
    const result = await checkAvailability({
      cabinId: cabin.id,
      startDate,
      endDate,
    });

    if (result.available) {
      return en
        ? `✅ **${cabin.name}** is available from ${labelDate(
            startDate,
            "en"
          )} to ${labelDate(endDate, "en")} (${result.numNights} nights). Would you like me to prepare the booking?`
        : `✅ **${cabin.name}** est disponible du ${labelDate(
            startDate
          )} au ${labelDate(endDate)} (${result.numNights} nuits). Souhaitez-vous que je prépare la réservation ?`;
    }

    const conflicts = result.conflicts?.length
      ? en
        ? `Booked slots: ${result.conflicts
            .map(
              (conflict) =>
                `${labelDate(conflict.from, "en")} → ${labelDate(
                  conflict.to,
                  "en"
                )}`
            )
            .join(", ")}.`
        : `Créneaux occupés : ${result.conflicts
            .map(
              (conflict) =>
                `du ${labelDate(conflict.from)} au ${labelDate(conflict.to)}`
            )
            .join(", ")}.`
      : "";

    return en
      ? `❌ **${cabin.name}** is unavailable on these dates. ${conflicts}`
      : `❌ **${cabin.name}** est indisponible sur ces dates. ${conflicts}`;
  }

  const results = await Promise.all(
    cabins.map(async (item) => ({
      cabin: item,
      result: await checkAvailability({
        cabinId: item.id,
        startDate,
        endDate,
      }),
    }))
  );

  const available = results.filter((entry) => entry.result.available);

  return [
    en
      ? `Availability from **${labelDate(startDate, "en")}** to **${labelDate(
          endDate,
          "en"
        )}**:`
      : `Voici les disponibilités du **${labelDate(startDate)}** au **${labelDate(
          endDate
        )}** :`,
    "",
    ...results.map(
      ({ cabin: item, result }) =>
        en
          ? `- ${result.available ? "✅" : "❌"} **${item.name}** · up to ${
              item.maxCapacity
            } guests · ${money(item.pricePerNight)}/night`
          : `- ${result.available ? "✅" : "❌"} **${item.name}** · ${
              item.maxCapacity
            } voyageurs · ${money(item.pricePerNight)}/nuit`
    ),
    "",
    available.length
      ? en
        ? `I can prepare a booking for ${available
            .map((entry) => `**${entry.cabin.name}**`)
            .join(", ")}. Which one do you prefer?`
        : `Je peux préparer une réservation pour ${available
            .map((entry) => `**${entry.cabin.name}**`)
            .join(", ")}. Dites-moi laquelle vous préférez.`
      : en
        ? "No cabin is free on these dates. I can check other dates if you like."
        : "Aucune cabane n’est libre sur ces dates. Je peux vérifier d’autres dates si vous le souhaitez.",
  ].join("\n");
}

export async function buildFallbackReply(messages) {
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const text = lastUser?.content || "";
  const normalized = normalize(text);
  const lang = detectLanguage(text);
  const en = lang === "en";

  if (!text.trim()) {
    return "Bonjour 👋 Je suis Mira, votre concierge. Posez-moi votre question sur les cabanes, les tarifs, les services ou vos réservations.";
  }

  const cabinsData = await listCabins();
  const cabins = cabinsData.cabins || [];

  if (cabinsData.error) {
    return en
      ? "I can’t load the cabins right now. Please try again in a moment or open [the cabins page](/cabins)."
      : "Je n’arrive pas à charger les cabanes pour le moment. Réessayez dans un instant ou ouvrez [la page des cabanes](/cabins).";
  }

  // Une action est en attente de confirmation (réservation ou annulation).
  const lastAssistant =
    [...messages].reverse().find((m) => m.role === "assistant")?.content || "";
  const pending = parseMarker(lastAssistant);

  if (pending) {
    if (isConfirmation(text)) {
      if (pending.action === "cancel") return handleCancel(messages, lang);
      if (pending.action === "update") return handleUpdate(messages, cabins, lang);
      return handleReservation(messages, cabins, lang);
    }

    if (
      /^(non|no|pas maintenant|not now|annule|annuler|cancel|laisse|never mind)\b/i.test(
        normalized
      )
    ) {
      return en
        ? "All right, I won’t confirm anything. Tell me if you’d like other dates or another cabin — I’m here to help."
        : "Très bien, je ne valide rien. Dites-moi si vous souhaitez d’autres dates ou une autre cabane — je reste à votre disposition.";
    }
  }

  if (
    /^(bonjour|salut|hello|hi|bonsoir|hey|coucou)\b/.test(normalized) &&
    normalized.length < 30
  ) {
    return en
      ? [
          "Hello 👋 I’m **Mira**, your concierge. I can help you:",
          "",
          "- discover the cabins and their rates,",
          "- check availability for your dates,",
          "- view, create, change or cancel a reservation,",
          "- explain our services (breakfast, babysitting, VIP transfer).",
          "",
          "What can I do for you?",
        ].join("\n")
      : [
          "Bonjour 👋 Je suis **Mira**, votre concierge. Je peux vous aider à :",
          "",
          "- découvrir les cabanes et leurs tarifs,",
          "- vérifier les disponibilités sur vos dates,",
          "- consulter, créer, modifier ou annuler une réservation,",
          "- détailler les services (petit-déjeuner, baby-sitting, transfert VIP).",
          "",
          "Que puis-je faire pour vous ?",
        ].join("\n");
  }

  if (
    /mes reservations|mes réservations|my reservations|my bookings|my trip/.test(
      normalized
    )
  ) {
    const reservations = await getMyReservations();

    if (!reservations.authenticated) {
      return en
        ? "🔐 Please sign in to view your reservations: [Sign in](/login). Once connected, I can view, change or cancel them with you."
        : "🔐 Connectez-vous pour accéder à vos réservations : [Se connecter](/login). Une fois connecté, je pourrai les consulter, les modifier ou les annuler avec vous.";
    }

    if (!reservations.reservations?.length) {
      return en
        ? "You have no reservations yet. Would you like to discover our cabins? [See the cabins](/cabins)"
        : "Vous n’avez aucune réservation pour le moment. Envie de découvrir nos cabanes ? [Voir les cabanes](/cabins)";
    }

    return [
      en ? "Here are your reservations:" : "Voici vos réservations :",
      "",
      ...reservations.reservations.map(
        (item) =>
          en
            ? `- **#${item.id} · ${item.cabin}** — ${item.startDateLabel} → ${
                item.endDateLabel
              } · ${item.numNights} nights · ${item.numGuests} guest${
                item.numGuests > 1 ? "s" : ""
              } · ${money(item.totalPrice)} · ${
                item.isPaid ? "✅ paid" : "⏳ pending payment"
              }${item.isPast ? " · past" : ""}`
            : `- **#${item.id} · ${item.cabin}** — ${item.startDateLabel} → ${
                item.endDateLabel
              } · ${item.numNights} nuits · ${item.numGuests} voyageur${
                item.numGuests > 1 ? "s" : ""
              } · ${money(item.totalPrice)} · ${
                item.isPaid ? "✅ payée" : "⏳ à payer"
              }${item.isPast ? " · passée" : ""}`
      ),
      "",
      en
        ? "I can cancel or change an upcoming reservation. Just tell me which one."
        : "Je peux annuler ou modifier une réservation à venir. Dites-moi laquelle.",
    ].join("\n");
  }

  if (/annul|cancel/.test(normalized)) {
    return handleCancel(messages, lang);
  }

  if (
    /modifi|changer|change|deplac|déplac|reporter|prolong|raccourci|update|move my|change my/.test(
      normalized
    )
  ) {
    return handleUpdate(messages, cabins, lang);
  }

  // Check availability FIRST (including holiday periods like réveillon, Noël)
  // This must come before the reservation check to avoid "je veux" triggering reservation prematurely
  if (
    /disponib|available|availability|libre|ses dates|ces dates|reveillon|réveillon|noel|noël|nouvel an|jour de l'an|saint.sylvestre|new year|christmas/.test(
      normalized
    ) ||
    (extractDates(text).length >= 2 &&
      /verifi|vérifi|check|possible/.test(normalized))
  ) {
    return handleAvailability(text, cabins, lang);
  }

  if (
    /reserv|réserver|reserver|book|je veux|je voudrais|j'aimerais|j’aimerais|i want|i would|i'd like/.test(
      normalized
    ) &&
    (findCabin(text, cabins) || extractDates(text).length > 0)
  ) {
    return handleReservation(messages, cabins, lang);
  }

  if (
    /tarif|prix|price|prices|cost|combien|cout|coût|budget|estimation|how much/.test(
      normalized
    ) &&
    findCabin(text, cabins)
  ) {
    const cabin = findCabin(text, cabins);
    const guests = extractGuests(text);
    const nightsMatch = normalized.match(/(\d{1,2})\s*nuits?/);
    const nights = nightsMatch ? Number(nightsMatch[1]) : 3;
    const estimate = await estimatePrice({
      cabinId: cabin.id,
      numNights: nights,
      numGuests: guests,
      breakfast: /petit[- ]?dejeuner|petit[- ]?déjeuner|breakfast/.test(
        normalized
      ),
      transfer: /transfert|navette|transfer/.test(normalized),
    });

    return en
      ? [
          `Estimate for **${cabin.name}** (up to ${cabin.maxCapacity} guests):`,
          "",
          `- ${nights} nights × ${money(estimate.nightlyRate)} = **${money(
            estimate.breakdown.cabin
          )}**`,
          `- Services: **${money(estimate.breakdown.extras)}**`,
          `- **Total: ${money(estimate.total)}**`,
          "",
          "Give me your exact dates to check availability and prepare the booking.",
        ].join("\n")
      : [
          `Estimation pour **${cabin.name}** (${cabin.maxCapacity} voyageurs max) :`,
          "",
          `- ${nights} nuits × ${money(estimate.nightlyRate)} = **${money(
            estimate.breakdown.cabin
          )}**`,
          `- Services : **${money(estimate.breakdown.extras)}**`,
          `- **Total : ${money(estimate.total)}**`,
          "",
          "Donnez-moi vos dates exactes pour vérifier la disponibilité et préparer la réservation.",
        ].join("\n");
  }

  if (
    /service|petit[- ]?dejeuner|petit[- ]?déjeuner|breakfast|baby|sitting|transfert|navette|aeroport|aéroport|airport|transfer/.test(
      normalized
    )
  ) {
    const services = await getServices();

    return en
      ? [
          "Here are our services and rates:",
          "",
          ...services.services.map(
            (service) =>
              `- **${serviceLabel(service.name, lang)}** · ${money(
                service.price
              )} ${serviceUnit(service.unit, lang)}`
          ),
          "",
          `Stays of ${services.bookingRules.minNights} to ${services.bookingRules.maxNights} nights · check-in from ${services.bookingRules.checkIn} · check-out before ${services.bookingRules.checkOut}.`,
          "",
          "I can add these services to your booking. Tell me what you’d like.",
        ].join("\n")
      : [
          "Voici nos services et leurs tarifs :",
          "",
          ...services.services.map(
            (service) =>
              `- **${service.name}** · ${money(service.price)} ${service.unit}`
          ),
          "",
          `Séjour de ${services.bookingRules.minNights} à ${services.bookingRules.maxNights} nuits · arrivée dès ${services.bookingRules.checkIn} · départ avant ${services.bookingRules.checkOut}.`,
          "",
          "Je peux ajouter ces services à votre réservation. Dites-moi ce qui vous intéresse.",
        ].join("\n");
  }

  if (
    /cabane|cabin|logement|hebergement|hébergement|disponible|liste|list/.test(
      normalized
    ) &&
    extractDates(text).length === 0
  ) {
    return en
      ? [
          "Here are our cabins and their rates:",
          "",
          ...cabins.map(
            (cabin) =>
              `- **${cabin.name}** · up to ${cabin.maxCapacity} guests · ${money(
                cabin.pricePerNight
              )}/night${
                cabin.discount > 0
                  ? ` (instead of ${money(cabin.regularPrice)})`
                  : ""
              }`
          ),
          "",
          "Tell me your dates and number of guests: I’ll check availability and prepare the booking.",
        ].join("\n")
      : [
          "Voici nos cabanes et leurs tarifs :",
          "",
          ...cabins.map(
            (cabin) =>
              `- **${cabin.name}** · jusqu’à ${
                cabin.maxCapacity
              } voyageurs · ${money(cabin.pricePerNight)}/nuit${
                cabin.discount > 0
                  ? ` (au lieu de ${money(cabin.regularPrice)})`
                  : ""
              }`
          ),
          "",
          "Dites-moi vos dates et le nombre de voyageurs : je vérifie les disponibilités et je prépare la réservation.",
        ].join("\n");
  }

  return en
    ? [
        "I’m here to help with everything about your stay at **Cabin Escape Resort**.",
        "",
        "You can ask me things like:",
        "- “Which cabins are available from 20 to 25 December 2026?”",
        "- “What is the rate for AquaLodge for 4 guests?”",
        "- “What services do you offer?”",
        "- “Show my reservations”",
        "",
        "How can I help?",
      ].join("\n")
    : [
        "Je suis là pour vous accompagner sur tout ce qui concerne votre séjour au **Cabin Escape Resort**.",
        "",
        "Vous pouvez me demander par exemple :",
        "- « Quelles cabanes sont disponibles du 20 au 25 décembre 2026 ? »",
        "- « Quel est le tarif de l’AquaLodge pour 4 personnes ? »",
        "- « Quels services proposez-vous ? »",
        "- « Voir mes réservations »",
        "",
        "Comment puis-je vous aider ?",
      ].join("\n");
}
