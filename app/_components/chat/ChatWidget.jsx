"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, X } from "lucide-react";
import ChatConversation from "./ChatConversation";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener("cabin-chat:open", openChat);
    return () => window.removeEventListener("cabin-chat:open", openChat);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // La page /chatbot affiche déjà une conversation plein écran.
  if (pathname?.startsWith("/chatbot")) return null;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-24 right-3 z-[60] w-[calc(100vw-1.5rem)] max-w-[430px] sm:right-6"
          >
            <ChatConversation onClose={() => setOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.4 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="group fixed bottom-5 right-5 z-[60] inline-flex items-center gap-2.5 rounded-full bg-gradient-to-br from-accent-300 via-accent-500 to-accent-700 px-4 py-3.5 text-primary-950 shadow-2xl shadow-accent-900/40 transition-shadow hover:shadow-glow sm:right-6"
        aria-label={open ? "Fermer l'assistant" : "Ouvrir l'assistant"}
      >
        {!open && (
          <span className="pointer-events-none absolute inset-0 rounded-full border border-accent-300/60 animate-pulse-ring" />
        )}
        {open ? (
          <X className="h-6 w-6" />
        ) : (
          <>
            <MessageCircle className="h-6 w-6" />
            <span className="hidden pr-1 text-sm font-semibold sm:inline">
              Besoin d&apos;aide ?
            </span>
          </>
        )}
      </motion.button>
    </>
  );
}
