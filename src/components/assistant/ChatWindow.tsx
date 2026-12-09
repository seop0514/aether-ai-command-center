import { useEffect, useRef, useState } from "react";
import { Bot, ChevronDown, ChevronRight, Sparkles, WandSparkles } from "lucide-react";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { getAIProviderAvailability, sendAIMessage, type ProviderAvailability } from "../../services/aiService";
import { useAppStore } from "../../store/appStore";
import type { AIProvider } from "../../types";

const quickPrompts = ["오늘의 생산성을 분석해 줘", "프로젝트 아이디어를 추천해 줘", "개발 작업을 정리해 줘", "데이터 분석을 도와줘"];
const providers: Array<{ id: AIProvider; label: string }> = [
  { id: "demo", label: "AETHER · 로컬 데모" },
  { id: "gemini", label: "Gemini API" },
  { id: "openai", label: "OpenAI API" },
];

export function ChatWindow() {
  const conversations = useAppStore((state) => state.conversations);
  const activeId = useAppStore((state) => state.activeConversationId);
  const addMessage = useAppStore((state) => state.addMessage);
  const addLog = useAppStore((state) => state.addLog);
  const addUsageRecord = useAppStore((state) => state.addUsageRecord);
  const showToast = useAppStore((state) => state.showToast);
  const conversation = conversations.find((item) => item.id === activeId);
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState<AIProvider>("demo");
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [showDemoInfo, setShowDemoInfo] = useState(true);
  const [providerAvailability, setProviderAvailability] = useState<ProviderAvailability>({
    openai: { available: false, model: "gpt-4o-mini" },
    gemini: { available: false, model: "gemini-3.8-flash" },
  });
  const [checkingProviders, setCheckingProviders] = useState(true);
  const [providerServerError, setProviderServerError] = useState(false);
  const scrollArea = useRef<HTMLDivElement>(null);
  const messages = conversation?.messages ?? [];
  const selectedProvider = providers.find((item) => item.id === provider) ?? providers[0];

  useEffect(() => {
    let active = true;
    getAIProviderAvailability()
      .then((availability) => {
        if (active) setProviderAvailability(availability);
      })
      .catch(() => {
        if (active) {
          setProviderServerError(true);
          setProviderAvailability({
            openai: { available: false, model: "gpt-4o-mini" },
            gemini: { available: false, model: "gemini-3.8-flash" },
          });
        }
      })
      .finally(() => {
        if (active) setCheckingProviders(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    scrollArea.current?.scrollTo({ top: scrollArea.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, loading]);

  const send = async (text: string) => {
    if (!conversation || loading) return;
    const conversationId = conversation.id;
    const history = conversation.messages
      .slice(-20)
      .map(({ role, content }) => ({ role, content: content.slice(-6_000) }));
    addMessage(conversationId, "user", text);
    setLoading(true);
    const startedAt = performance.now();
    try {
      const result = await sendAIMessage({ message: text, history, provider });
      const responseTime = Math.round(performance.now() - startedAt);
      addMessage(conversationId, "assistant", result.content, result.provider);
      addUsageRecord({
        tokens: result.tokens,
        responseTime,
        category: result.provider === "demo" ? "Assistant" : result.provider,
        success: true,
      });
      addLog({
        name: result.provider === "demo"
          ? "로컬 데모 응답"
          : `${result.provider === "openai" ? "OpenAI" : "Gemini"} API 응답`,
        type: "Assistant",
        status: "Success",
        details: result.mode === "demo"
          ? `“${text.slice(0, 80)}” 요청을 로컬 데모에서 처리했습니다. 외부 AI 서비스에는 연결하지 않았습니다.`
          : `${result.provider === "openai" ? "OpenAI" : "Gemini"} API(${result.model})에서 응답을 받았습니다.`,
        duration: responseTime,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "AI 답변을 가져오지 못했습니다.";
      addLog({
        name: `${provider === "openai" ? "OpenAI" : provider === "gemini" ? "Gemini" : "로컬 데모"} 응답 실패`,
        type: "Assistant",
        status: "Failed",
        details: message,
        duration: Math.round(performance.now() - startedAt),
      });
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="chat-window panel">
      <div className="chat-window-header">
        <div className="model-selector-wrap">
          <button className="model-selector" onClick={() => setModelMenuOpen(!modelMenuOpen)}>
            <span className="model-mark"><WandSparkles size={15} /></span><span><strong>{selectedProvider.label}</strong><small>{provider === "demo" ? "답변은 브라우저에서 생성됩니다" : `모델: ${providerAvailability[provider].model}`}</small></span><ChevronDown size={14} />
          </button>
          {modelMenuOpen && <div className="model-menu">{providers.map((item) => {
            const available = item.id === "demo" || providerAvailability[item.id].available;
            const status = item.id === "demo"
              ? "항상 사용 가능"
              : checkingProviders ? "연결 확인 중"
                : providerServerError ? "API 서버 연결 안 됨"
                  : available ? "키 설정됨" : "API 키 필요";
            const help = providerServerError
              ? "API 서버가 실행 중인지 확인하세요."
              : `${item.label} 사용을 위해 서버 환경 변수에 API 키를 설정하세요.`;
            return <button key={item.id} className={provider === item.id ? "selected" : ""} disabled={!available} title={!available ? help : undefined} onClick={() => { setProvider(item.id); setModelMenuOpen(false); }}>{item.label}<span>{status}</span></button>;
          })}</div>}
        </div>
        <div className={`chat-window-state ${provider !== "demo" ? "api-connected" : ""}`}><span className="status-dot" />{provider === "demo" ? "로컬 데모" : `${provider === "openai" ? "OpenAI" : "Gemini"} API 사용`}</div>
      </div>
      {showDemoInfo && <div className="demo-banner"><span className="demo-banner-icon"><Sparkles size={14} /></span><span>{provider === "demo"
        ? <><strong>로컬 데모 모드</strong> — 외부 AI 요청 없이 브라우저에서 예시 답변을 생성합니다.</>
        : <><strong>{provider === "openai" ? "OpenAI" : "Gemini"} API 선택됨</strong> — 메시지가 선택한 AI 서비스로 전송됩니다. API 키는 서버에서만 관리됩니다.</>}</span><button onClick={() => setShowDemoInfo(false)} aria-label="연결 안내 닫기">×</button></div>}
      <div className={`chat-scroll-area ${!messages.length ? "chat-empty-area" : ""}`} ref={scrollArea}>
        {messages.length ? (
          <div className="messages-stack">
            {messages.map((message) => <ChatMessage key={message.id} message={message} />)}
            {loading && <div className="typing-indicator"><span className="chat-avatar assistant-avatar"><Bot size={16} /></span><div><i /><i /><i /></div><span>{provider === "demo" ? "로컬 데모 답변을 준비하고 있습니다" : `${provider === "openai" ? "OpenAI" : "Gemini"}에서 답변을 가져오고 있습니다`}</span></div>}
          </div>
        ) : (
          <div className="chat-welcome">
            <div className="chat-welcome-icon"><Sparkles size={21} /></div>
            <span className="section-eyebrow">나만의 AI 작업 공간</span>
            <h2>무엇이 궁금하신가요?</h2>
            <p>{provider === "demo"
              ? "질문을 입력하거나 아래 추천 질문을 선택해 보세요. 답변은 로컬 데모 엔진이 생성합니다."
              : `질문을 입력하거나 아래 추천 질문을 선택해 보세요. 답변은 ${provider === "openai" ? "OpenAI" : "Gemini"}에서 생성됩니다.`}</p>
            <div className="quick-prompts">{quickPrompts.map((prompt) => <button key={prompt} onClick={() => send(prompt)}><span><Sparkles size={14} /></span>{prompt}<ChevronRight size={15} /></button>)}</div>
          </div>
        )}
      </div>
      {messages.length > 0 && !loading && messages.length < 3 && (
        <div className="chat-quick-row">{quickPrompts.map((prompt) => <button key={prompt} onClick={() => send(prompt)}><Sparkles size={12} />{prompt}</button>)}</div>
      )}
      <ChatInput onSend={send} loading={loading} provider={provider} />
    </section>
  );
}
