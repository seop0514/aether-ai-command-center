import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowUp, LoaderCircle, Paperclip, Plus } from "lucide-react";
import { Button } from "../common/Button";
import { useAppStore } from "../../store/appStore";
import type { AIProvider } from "../../types";

interface Props {
  onSend: (message: string) => void;
  loading: boolean;
  provider: AIProvider;
}

export function ChatInput({ onSend, loading, provider }: Props) {
  const [value, setValue] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);
  const showToast = useAppStore((state) => state.showToast);
  const send = () => {
    if (!value.trim() || loading) return;
    onSend(value.trim());
    setValue("");
    if (textarea.current) textarea.current.style.height = "auto";
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  return (
    <div className="chat-input-wrap">
      <div className="chat-input-box">
        <textarea
          ref={textarea}
          rows={1}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            event.target.style.height = "auto";
            event.target.style.height = `${Math.min(event.target.scrollHeight, 140)}px`;
          }}
          onKeyDown={onKeyDown}
          placeholder="AETHER에게 메시지를 입력하세요..."
          aria-label="메시지 입력"
          disabled={loading}
        />
        <div className="chat-input-controls">
          <button className="input-tool" title="첨부 파일 안내" onClick={() => showToast("로컬 데모 모드에서는 파일 첨부를 지원하지 않습니다.", "info")}><Plus size={16} /><Paperclip size={14} /></button>
          <div className="input-hint">Shift + Enter 줄바꿈</div>
          <Button variant="primary" size="sm" className="send-button" aria-label="메시지 보내기" disabled={!value.trim() || loading} onClick={send}>
            {loading ? <LoaderCircle size={15} className="spin" /> : <ArrowUp size={16} />}
          </Button>
        </div>
      </div>
      <p className="chat-input-disclaimer">
        {provider === "demo"
          ? "로컬 데모 모드입니다. 답변은 브라우저에서 생성되며 외부 AI 서비스를 사용하지 않습니다."
          : `메시지가 ${provider === "openai" ? "OpenAI" : "Gemini"}로 전송됩니다. 민감한 정보 입력에 주의하세요. API 키는 서버에서만 관리됩니다.`}
      </p>
    </div>
  );
}
