"use client";

import { useEffect, useRef } from "react";
import { useChat } from "@ai-sdk/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";
import {
  ArrowUp,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  Square,
  X,
} from "lucide-react";

const QUICK_PROMPTS = [
  "Quelles cabanes sont disponibles ?",
  "Quels sont les tarifs et les services ?",
  "Voir mes réservations",
  "Je cherche un séjour pour 4 personnes",
];

const TOOL_LABELS = {
  listCabins: "Consultation des cabanes",
  getCabinDetails: "Recherche de la cabane",
  checkAvailability: "Vérification des disponibilités",
  getServices: "Lecture des services et tarifs",
  estimatePrice: "Calcul du tarif",
  getMyReservations: "Lecture de vos réservations",
  createReservation: "Création de la réservation",
  updateReservation: "Modification de la réservation",
  cancelReservation: "Annulation de la réservation",
};

function ToolStatus({ invocations }) {
  if (!invocations?.length) return null;

  return (
    <div className="mt-2 space-y-1.5">
      {invocations.map((invocation, index) => {
        const done = invocation.state === "result";
        const label =
          TOOL_LABELS[invocation.toolName] || invocation.toolName || "Action";

        return (
          <div
            key={`${invocation.toolCallId || invocation.toolName}-${index}`}
            className="flex items-center gap-2 text-[11px] text-primary-300"
          >
            {done ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-400" />
            )}
            <span>{done ? `${label} — terminé` : `${label}…`}</span>
          </div>
        );
      })}
    </div>
  );
}

function Markdown({ children }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children: content }) => (
          <p className="mb-2 leading-relaxed last:mb-0">{content}</p>
        ),
        strong: ({ children: content }) => (
          <strong className="font-semibold text-accent-200">{content}</strong>
        ),
        em: ({ children: content }) => (
          <em className="text-primary-200">{content}</em>
        ),
        a: ({ href, children: content }) => (
          <a
            href={href}
            target={href?.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="font-medium text-accent-300 underline decoration-accent-500/50 underline-offset-2 hover:text-accent-200"
          >
            {content}
          </a>
        ),
        ul: ({ children: content }) => (
          <ul className="mb-2 ml-4 list-disc space-y-1 last:mb-0">{content}</ul>
        ),
        ol: ({ children: content }) => (
          <ol className="mb-2 ml-4 list-decimal space-y-1 last:mb-0">{content}</ol>
        ),
        li: ({ children: content }) => <li className="pl-0.5">{content}</li>,
        h1: ({ children: content }) => (
          <h3 className="mb-2 font-display text-base font-semibold text-accent-200">
            {content}
          </h3>
        ),
        h2: ({ children: content }) => (
          <h3 className="mb-2 font-display text-base font-semibold text-accent-200">
            {content}
          </h3>
        ),
        h3: ({ children: content }) => (
          <h4 className="mb-1.5 font-semibold text-accent-200">{content}</h4>
        ),
        code: ({ inline, className, children: content, ...props }) =>
          inline ? (
            <code
              {...props}
              className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] text-accent-100"
            >
              {content}
            </code>
          ) : (
            <pre className="my-2 overflow-x-auto rounded-xl bg-black/40 p-3 text-[0.8em]">
              <code {...props}>{content}</code>
            </pre>
          ),
        table: ({ children: content }) => (
          <div className="my-2 overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-left text-[0.85em]">{content}</table>
          </div>
        ),
        th: ({ children: content }) => (
          <th className="bg-white/5 px-3 py-2 font-semibold text-accent-200">
            {content}
          </th>
        ),
        td: ({ children: content }) => (
          <td className="border-t border-white/5 px-3 py-2">{content}</td>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

export default function ChatConversation({
  onClose,
  embedded = false,
  className = "",
}) {
  const scrollRef = useRef(null);
  const formRef = useRef(null);
  const inputRef = useRef(null);

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    stop,
    reload,
    error,
    setMessages,
    append,
  } = useChat({ api: "/api/chat" });

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, isLoading]);

  useEffect(() => {
    if (embedded) inputRef.current?.focus();
  }, [embedded]);

  const submitQuickPrompt = (prompt) => {
    if (isLoading) return;
    if (typeof append === "function") {
      append({ role: "user", content: prompt });
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (input.trim() && !isLoading) formRef.current?.requestSubmit();
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-primary-950/95 shadow-2xl backdrop-blur-xl ${
        embedded
          ? "h-[72vh] min-h-[560px]"
          : "h-[min(640px,calc(100dvh-7.5rem))]"
      } ${className}`}
    >
      {/* En-tête */}
      <div className="flex items-center gap-3 border-b border-white/10 bg-gradient-to-r from-primary-900/90 to-primary-950/90 px-4 py-3.5">
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-300 to-accent-600 text-primary-950 shadow-lg">
          <Sparkles className="h-5 w-5" />
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-primary-950 bg-emerald-400" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-semibold text-primary-50">
            Mira · Concierge IA
          </p>
          <p className="text-[11px] font-medium text-emerald-300/90">
            En ligne · Français / English
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMessages([])}
          className="rounded-full p-2 text-primary-400 transition-colors hover:bg-white/5 hover:text-accent-300"
          aria-label="Réinitialiser la conversation"
          title="Nouvelle conversation"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-primary-400 transition-colors hover:bg-white/5 hover:text-accent-300"
            aria-label="Fermer le chat"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-4 overflow-y-auto px-4 py-5 scroll-smooth"
      >
        {isEmpty && (
          <div className="flex h-full flex-col justify-center">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500/15 text-accent-300">
                <Sparkles className="h-7 w-7" />
              </div>
              <p className="font-display text-lg font-semibold text-primary-50">
                Bienvenue au Cabin Escape Resort
              </p>
              <p className="mx-auto mt-2 max-w-[280px] text-sm leading-relaxed text-primary-300">
                Je peux consulter les disponibilités, expliquer les tarifs,
                gérer vos réservations et vous conseiller sur nos services.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => submitQuickPrompt(prompt)}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-left text-[13px] text-primary-200 transition-all hover:border-accent-500/50 hover:bg-accent-500/10 hover:text-accent-100"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) => {
          const isUser = message.role === "user";
          const toolInvocations = message.toolInvocations || [];
          const hasText = Boolean(message.content?.trim());

          if (!isUser && !hasText && toolInvocations.length === 0) return null;

          return (
            <motion.div
              key={message.id || index}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={
                  isUser
                    ? "max-w-[85%] rounded-2xl rounded-br-md bg-accent-500 px-4 py-2.5 text-[13.5px] leading-relaxed text-primary-950 shadow-md"
                    : "max-w-[92%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-4 py-3 text-[13.5px] text-primary-100"
                }
              >
                {isUser ? (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                ) : (
                  <>
                    {hasText && <Markdown>{message.content}</Markdown>}
                    <ToolStatus invocations={toolInvocations} />
                  </>
                )}
              </div>
            </motion.div>
          );
        })}

        {isLoading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-3 rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-4 py-3">
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-400 [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-400 [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent-400" />
              </span>
              <button
                type="button"
                onClick={stop}
                className="flex items-center gap-1.5 text-[11px] font-medium text-primary-300 hover:text-accent-300"
              >
                <Square className="h-3 w-3" />
                Arrêter
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[13px] text-rose-200">
            <p className="font-medium">
              Je n&apos;arrive pas à répondre pour le moment.
            </p>
            <p className="mt-1 text-rose-200/70">
              Vérifiez la connexion puis réessayez.
            </p>
            <button
              type="button"
              onClick={() => reload()}
              className="mt-2 rounded-full bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-100 transition-colors hover:bg-rose-500/30"
            >
              Réessayer
            </button>
          </div>
        )}
      </div>

      {/* Saisie */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="border-t border-white/10 bg-primary-950/80 p-3"
      >
        <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 transition-colors focus-within:border-accent-500/60">
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="Posez votre question…"
            className="max-h-28 min-h-[24px] flex-1 resize-none bg-transparent py-1.5 text-[13.5px] text-primary-50 placeholder:text-primary-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-500 text-primary-950 transition-all hover:bg-accent-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-primary-500"
            aria-label="Envoyer le message"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-center text-[10px] leading-tight text-primary-500">
          Réponses générées par IA · Le paiement se fait sur la page de
          réservation sécurisée.
        </p>
      </form>
    </div>
  );
}
