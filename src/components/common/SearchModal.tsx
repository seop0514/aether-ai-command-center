import { useMemo, useState } from "react";
import { ArrowUpRight, Command, FileClock, LayoutDashboard, MessageSquare, Search } from "lucide-react";
import { useAppStore } from "../../store/appStore";
import type { PageId } from "../../types";
import { Modal } from "./Modal";
import { logDetails, logName, sourceLabel, typeLabel } from "../../utils/format";

interface Props {
  open: boolean;
  onClose: () => void;
}

const pages: Array<{ id: PageId; label: string }> = [
  { id: "overview", label: "대시보드" },
  { id: "assistant", label: "AI 비서" },
  { id: "activity", label: "활동 기록" },
  { id: "analytics", label: "분석" },
  { id: "settings", label: "설정" },
];

export function SearchModal({ open, onClose }: Props) {
  const [query, setQuery] = useState("");
  const logs = useAppStore((state) => state.logs);
  const conversations = useAppStore((state) => state.conversations);
  const setPage = useAppStore((state) => state.setCurrentPage);
  const setActiveConversation = useAppStore((state) => state.setActiveConversation);

  const results = useMemo(() => {
    const text = query.trim().toLowerCase();
    const matches = (value: string) => !text || value.toLowerCase().includes(text);
    return {
      pages: pages.filter((item) => matches(item.label)),
      logs: logs.filter((item) => matches(`${logName(item.name)} ${typeLabel(item.type)} ${logDetails(item.details)}`)).slice(0, 4),
      conversations: conversations.filter((item) =>
        matches(`${item.title} ${item.messages.map((message) => message.content).join(" ")}`),
      ).slice(0, 4),
    };
  }, [query, logs, conversations]);

  const navigate = (page: PageId) => {
    setPage(page);
    onClose();
    setQuery("");
  };

  return (
    <Modal open={open} onClose={onClose} className="search-modal">
      <div className="search-modal-input">
        <Search size={19} />
        <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="무엇이든 검색하세요..." />
        <kbd>ESC</kbd>
      </div>
      <div className="search-results">
        {results.pages.length > 0 && (
          <section>
            <p className="search-section-label">메뉴</p>
            {results.pages.map((item, index) => (
              <button key={item.id} className="search-result" onClick={() => navigate(item.id)}>
                <span className="search-result-icon">{index === 0 ? <LayoutDashboard size={16} /> : <ArrowUpRight size={16} />}</span>
                <span>{item.label}</span><ArrowUpRight className="result-arrow" size={15} />
              </button>
            ))}
          </section>
        )}
        {results.logs.length > 0 && (
          <section>
            <p className="search-section-label">활동 기록</p>
            {results.logs.map((item) => (
              <button key={item.id} className="search-result" onClick={() => navigate("activity")}>
                <span className="search-result-icon"><FileClock size={16} /></span>
                <span className="search-result-copy"><strong>{logName(item.name)}</strong><small>{typeLabel(item.type)} · {sourceLabel(item.source)}</small></span>
                <ArrowUpRight className="result-arrow" size={15} />
              </button>
            ))}
          </section>
        )}
        {results.conversations.length > 0 && (
          <section>
            <p className="search-section-label">대화 기록</p>
            {results.conversations.map((item) => (
              <button
                key={item.id}
                className="search-result"
                onClick={() => {
                  setActiveConversation(item.id);
                  navigate("assistant");
                }}
              >
                <span className="search-result-icon"><MessageSquare size={16} /></span>
                <span className="search-result-copy"><strong>{item.title}</strong><small>메시지 {item.messages.length}개</small></span>
                <ArrowUpRight className="result-arrow" size={15} />
              </button>
            ))}
          </section>
        )}
        {!results.pages.length && !results.logs.length && !results.conversations.length && (
          <div className="empty-state compact"><div className="empty-icon"><Command size={19} /></div><strong>검색 결과가 없습니다</strong><span>다른 검색어를 입력해 보세요.</span></div>
        )}
      </div>
      <footer className="search-footer"><span><kbd>↵</kbd> 선택</span><span><kbd>⌘ K</kbd> 검색</span></footer>
    </Modal>
  );
}
