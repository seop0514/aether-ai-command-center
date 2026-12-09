import { useState } from "react";
import { Clock3, MessageSquare, MoreHorizontal, Plus, Trash2 } from "lucide-react";
import { useAppStore } from "../../store/appStore";
import { relativeTime } from "../../utils/format";

export function ChatHistory() {
  const conversations = useAppStore((state) => state.conversations);
  const activeId = useAppStore((state) => state.activeConversationId);
  const setActive = useAppStore((state) => state.setActiveConversation);
  const addConversation = useAppStore((state) => state.addConversation);
  const deleteConversation = useAppStore((state) => state.deleteConversation);
  const addLog = useAppStore((state) => state.addLog);
  const showToast = useAppStore((state) => state.showToast);
  const [menuId, setMenuId] = useState<string | null>(null);
  const startConversation = () => {
    addConversation();
    addLog({ name: "새 대화 시작", type: "Assistant", status: "Success", details: "새 로컬 대화를 만들었습니다.", duration: 0 });
  };

  return (
    <aside className="chat-history panel">
      <div className="history-heading"><div><span className="section-eyebrow">내 작업 공간</span><h2>대화 기록</h2></div><button className="mini-icon-button" onClick={startConversation} title="새 대화"><Plus size={16} /></button></div>
      <button className="new-chat-button" onClick={startConversation}><Plus size={16} /> 새 대화</button>
      <div className="history-list">
        <div className="history-date-label"><Clock3 size={12} /> 최근 대화</div>
        {conversations.length ? conversations.map((conversation) => (
          <div className={`history-item-wrap ${activeId === conversation.id ? "active" : ""}`} key={conversation.id}>
            <button className="history-item" onClick={() => setActive(conversation.id)}>
              <MessageSquare size={15} />
              <span><strong>{conversation.title}</strong><small>{conversation.messages.length ? relativeTime(conversation.createdAt) : "대화를 시작해 보세요"}</small></span>
            </button>
            <button className="history-menu-button" title="대화 옵션" onClick={() => setMenuId(menuId === conversation.id ? null : conversation.id)}><MoreHorizontal size={15} /></button>
            {menuId === conversation.id && <div className="history-menu">
              <button onClick={() => { deleteConversation(conversation.id); addLog({ name: "대화 삭제", type: "Assistant", status: "Success", details: `“${conversation.title}” 대화를 로컬 저장소에서 삭제했습니다.`, duration: 0 }); setMenuId(null); showToast("대화를 삭제했습니다.", "info"); }}><Trash2 size={14} /> 대화 삭제</button>
            </div>}
          </div>
        )) : <div className="history-empty">저장된 대화가 없습니다.</div>}
      </div>
      <div className="history-footer"><span className="local-storage-icon"><Clock3 size={13} /></span><span><strong>로컬에 저장됨</strong><small>대화 기록은 이 브라우저에 보관됩니다</small></span></div>
    </aside>
  );
}
