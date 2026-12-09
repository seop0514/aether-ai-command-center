import { ChatHistory } from "../components/assistant/ChatHistory";
import { ChatWindow } from "../components/assistant/ChatWindow";

export function Assistant() {
  return (
    <div className="assistant-page">
      <div className="assistant-intro"><div><span className="section-eyebrow"><span className="eyebrow-dot purple-dot" /> 생각을 확장하는 공간</span><h2>생각을 정리하고, 다음을 시작하세요.</h2><p>대화 기록은 브라우저에 저장됩니다. AI 제공자를 선택하면 메시지가 해당 서비스로 전송됩니다.</p></div><div className="privacy-chip"><span className="status-dot" /> API 키는 서버에 보관</div></div>
      <div className="assistant-layout"><ChatHistory /><ChatWindow /></div>
    </div>
  );
}
