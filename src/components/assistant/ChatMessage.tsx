import { useState } from "react";
import { Bot, Check, Copy, Sparkles, UserRound } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "../../types";
import { formatDateTime } from "../../utils/format";

export function ChatMessage({ message }: { message: ChatMessageType }) {
  const [copied, setCopied] = useState(false);
  const isAssistant = message.role === "assistant";
  const providerLabel = message.provider === "openai"
    ? "OpenAI 응답"
    : message.provider === "gemini" ? "Gemini 응답" : "로컬 데모";
  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can be unavailable outside secure contexts.
      setCopied(false);
    }
  };

  return (
    <article className={`chat-message ${isAssistant ? "assistant-message" : "user-message"}`}>
      <div className={`chat-avatar ${isAssistant ? "assistant-avatar" : "user-avatar"}`}>{isAssistant ? <Bot size={16} /> : <UserRound size={15} />}</div>
      <div className="chat-message-content">
      <div className="chat-message-meta"><strong>{isAssistant ? "AETHER" : "나"}</strong><span>{formatDateTime(message.timestamp)}</span>{isAssistant && <span className="demo-response-tag"><Sparkles size={10} /> {providerLabel}</span>}</div>
        <div className="chat-message-text">{message.content.split("\n").map((line, index) => <p key={`${message.id}-${index}`}>{line || "\u00a0"}</p>)}</div>
        <button className="message-copy" onClick={copyMessage} aria-label="메시지 복사">{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? "복사됨" : "복사"}</button>
      </div>
    </article>
  );
}
