"use client";

import { useEffect, useRef } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isStreaming: boolean;
  isLoadingHistory: boolean;
  isHistoryUnavailable: boolean;
}

export default function Composer({
  value,
  onChange,
  onSend,
  isStreaming,
  isLoadingHistory,
  isHistoryUnavailable,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Grow with the content, up to roughly five lines.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [value]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      onSend();
    }
  };

  const isLocked = isLoadingHistory || isHistoryUnavailable;
  const canSend = value.trim().length > 0 && !isStreaming && !isLocked;

  return (
    <div className="shrink-0 px-3 pb-3 pt-1 sm:px-4 sm:pb-4">
      <div className="flex items-end gap-2 rounded-2xl border border-white/70 bg-sheet/70 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_10px_30px_-22px_rgba(28,20,10,0.5)] backdrop-blur-md transition-colors focus-within:border-primary-300 focus-within:bg-sheet/85 focus-within:ring-2 focus-within:ring-primary-500/20">
        <label htmlFor="qbot-input" className="sr-only">
          Ask Qbot a question
        </label>
        <textarea
          id="qbot-input"
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          maxLength={5000}
          disabled={isLocked}
          placeholder={
            isHistoryUnavailable
              ? "This conversation couldn't open"
              : isLoadingHistory
                ? "Loading this conversation…"
                : isStreaming
                  ? "Qbot is still answering…"
                  : "Ask Qbot a question…"
          }
          aria-describedby="qbot-composer-hint"
          className="max-h-40 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-[0.9375rem] leading-6 text-ink outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden placeholder:text-ink-quiet disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          type="button"
          onClick={onSend}
          disabled={!canSend}
          aria-label={
            isStreaming
              ? "Qbot is replying"
              : isLoadingHistory
                ? "Loading conversation"
                : isHistoryUnavailable
                  ? "Conversation unavailable"
                  : "Send message"
          }
          aria-busy={isStreaming || isLocked}
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2",
            canSend
              ? "bg-exam text-white hover:bg-exam-edge active:scale-[0.98]"
              : "bg-well/80 text-ink-quiet",
          )}
        >
          {isStreaming ? (
            <Loader2 size={17} className="animate-spin" aria-hidden="true" />
          ) : (
            <ArrowUp size={17} aria-hidden="true" />
          )}
        </button>
      </div>

      <span id="qbot-composer-hint" className="sr-only">
        Enter to send. Shift + Enter for a new line.
      </span>

      {value.length > 4500 && (
        <p className="mt-1.5 pr-1 text-right text-[0.6875rem] tabular-nums text-ink-quiet">
          {value.length}/5000
        </p>
      )}
    </div>
  );
}
