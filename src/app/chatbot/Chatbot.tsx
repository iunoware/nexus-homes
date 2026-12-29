"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ChatbotButton from "./ChatbotButton";
import ChatMessage from "./ChatMessage";
import SuggestedQuestions from "./SuggestedQuestions";
import useChatbot from "./hooks/useChatbot";
import type { ActionType, ChatbotAction } from "./types/chatbot";
import "./chatbot.css";

export interface ChatbotProps {
  companyName?: string;
  actionLinks?: Partial<Record<ActionType, string>>;
  /** Optional controlled open state when mounted inside FloatingButtons */
  isOpen?: boolean;
  onClose?: () => void;
  onToggle?: () => void;
  hideLauncher?: boolean;
}

export default function Chatbot({
  companyName = "Nexus Assistant",
  actionLinks = {},
  isOpen: controlledOpen,
  onClose: onControlledClose,
  onToggle: onControlledToggle,
  hideLauncher = false,
}: ChatbotProps) {
  const router = useRouter();
  const {
    isOpen: internalOpen,
    messages,
    currentQuestionId,
    suggestedQuestions,
    canGoBack,
    toggleChat: internalToggle,
    closeChat: internalClose,
    selectQuestion,
    goBack,
    restartChat,
  } = useChatbot();

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;
  const closeChat = onControlledClose ?? internalClose;
  const toggleChat = onControlledToggle ?? internalToggle;

  const messagesRef = useRef<HTMLDivElement>(null);
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    if (!isOpen || !messagesRef.current) return;

    const container = messagesRef.current;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const frame = requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: reducedMotion ? "instant" : "smooth",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeChat();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeChat]);

  const handleAction = (action: ChatbotAction) => {
    const link = actionLinks[action.type]?.trim();

    if (!link) {
      setActionMessage(
        `${action.label} will be available after website integration.`,
      );
      return;
    }

    setActionMessage("");

    if (
      link.startsWith("/") &&
      !link.startsWith("//") &&
      !link.includes("\\")
    ) {
      router.push(link);
      return;
    }

    if (link.startsWith("https://")) {
      window.open(link, "_blank", "noopener,noreferrer");
      return;
    }

    if (link.startsWith("tel:") || link.startsWith("mailto:")) {
      window.location.href = link;
      return;
    }

    setActionMessage("This action is currently unavailable.");
  };

  const handleQuestion = (questionId: string) => {
    setActionMessage("");
    selectQuestion(questionId);
  };

  const handleBack = () => {
    setActionMessage("");
    goBack();
  };

  const handleRestart = () => {
    setActionMessage("");
    restartChat();
  };

  return (
    <div className="property-chatbot font-body">
      {isOpen && (
        <section
          aria-label="Nexus property assistance chatbot"
          className="chatbot-panel flex flex-col overflow-hidden rounded-[24px] border border-[#e1e3e7] bg-white text-[#111318]"
        >
          {/* Header */}
          <header className="flex shrink-0 items-center justify-between border-b-2 border-[#d4a64a] bg-[#07152f] px-5 py-5 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#d4a64a]/60 bg-white/5 transition-transform duration-300 hover:scale-105">
                <span className="font-heading text-3xl font-bold leading-none text-[#d4a64a]">
                  N
                </span>
              </div>

              <div className="min-w-0">
                <h2 className="truncate font-heading text-[17px] font-semibold tracking-tight text-white">
                  {companyName}
                </h2>
                <p className="mt-1 text-[11px] font-medium text-[#d4a64a]">
                  Your property discovery guide
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeChat}
              aria-label="Close chatbot"
              className="group ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#d4a64a] transition-all duration-300 hover:bg-white/10 hover:text-white active:scale-90"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:rotate-90"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </header>

          {/* Controls */}
          <div className="flex shrink-0 items-center justify-between border-b border-[#e1e3e7] bg-[#f7f6f2] px-5 py-3">
            <button
              type="button"
              onClick={handleBack}
              disabled={!canGoBack}
              className="group flex items-center gap-1.5 text-xs font-medium text-[#07152f] transition-colors duration-200 hover:text-[#003b91] disabled:cursor-not-allowed disabled:text-[#a5a8af]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="transition-transform duration-200 group-enabled:group-hover:-translate-x-1"
              >
                <path d="m12 19-7-7 7-7" />
                <path d="M5 12h14" />
              </svg>
              Back
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="group flex items-center gap-1.5 text-xs font-medium text-[#07152f] transition-colors duration-200 hover:text-[#003b91]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="transition-transform duration-500 group-hover:-rotate-45"
              >
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              Restart
            </button>
          </div>

          {/* Messages */}
          <div
            ref={messagesRef}
            role="log"
            aria-live="polite"
            className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain bg-white px-4 py-5"
          >
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                onAction={handleAction}
              />
            ))}
          </div>

          {/* Action feedback */}
          {actionMessage && (
            <div
              role="status"
              className="nexus-bot-message mx-4 mb-3 rounded-xl border border-[#d4a64a]/40 bg-[#f7f6f2] px-3 py-3 text-xs leading-relaxed text-[#07152f]"
            >
              {actionMessage}
            </div>
          )}

          {/* Suggested questions */}
          <div className="max-h-[45%] shrink-0 overflow-y-auto overscroll-contain border-t border-[#e1e3e7] bg-white">
            <SuggestedQuestions
              key={`${currentQuestionId ?? "welcome"}-${suggestedQuestions
                .map((question) => question.id)
                .join("-")}`}
              questions={suggestedQuestions}
              onSelect={handleQuestion}
            />
          </div>
        </section>
      )}

      {!hideLauncher && <ChatbotButton isOpen={isOpen} onToggle={toggleChat} />}
    </div>
  );
}
