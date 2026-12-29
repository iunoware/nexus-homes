"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import ChatbotButton from "../app/chatbot/ChatbotButton";
import "../app/chatbot/chatbot.css";
import {
  chatbotActionLinks,
  getWhatsAppLink,
  siteConfig,
} from "../lib/site-config";
import { WhatsAppIcon } from "./Icons";


// Lazy-load the full chatbot engine and conversation data only when the user opens it
const LazyChatbot = dynamic(() => import("../app/chatbot/Chatbot"), {
  ssr: false,
});

const FLOAT_CSS = `
@keyframes float-btn { 0%,100% { translate:0 0 } 50% { translate:0 -6px } }
.float-btn { animation:float-btn 4s ease-in-out infinite }
@media(prefers-reduced-motion:reduce) { .float-btn { animation:none } }
`;

const whatsappButtonClass =
  "float-btn flex h-12 w-12 items-center justify-center rounded-full bg-[#0B7A3E] text-white shadow-[0_12px_30px_rgba(7,21,47,.3)] transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:h-14 sm:w-14";

export default function FloatingButtons() {
  const [hasOpened, setHasOpened] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const toggleChat = useCallback(() => {
    setHasOpened(true);
    setIsOpen((prev) => !prev);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Support external triggers dispatching "open-chatbot"
  useEffect(() => {
    const handleOpenEvent = (event: Event) => {
      event.preventDefault();
      setHasOpened(true);
      setIsOpen(true);
    };

    window.addEventListener("open-chatbot", handleOpenEvent);
    return () => window.removeEventListener("open-chatbot", handleOpenEvent);
  }, []);

  return (
    <>
      {/* Lazy-loaded chatbot panel (mounts only after first open) */}
      {hasOpened && (
        <LazyChatbot
          companyName={siteConfig.assistantName}
          actionLinks={chatbotActionLinks}
          isOpen={isOpen}
          onClose={closeChat}
          onToggle={toggleChat}
          hideLauncher
        />
      )}

      <div className="fixed bottom-4 right-3 z-[45] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
        <style>{FLOAT_CSS}</style>

        {/* Chatbot launcher (positioned above WhatsApp button) */}
        <div className="property-chatbot font-body">
          <ChatbotButton isOpen={isOpen} onToggle={toggleChat} />
        </div>

        {/* WhatsApp floating button (positioned below chatbot launcher) */}
        <a
          href={getWhatsAppLink()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          className={whatsappButtonClass}
        >
          <WhatsAppIcon className="h-6 w-6 sm:h-7 sm:w-7" />
        </a>
      </div>
    </>
  );
}
