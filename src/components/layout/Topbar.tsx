import { useState } from "react";
import { Bell, ChevronDown, Menu, Search, Settings2, Sparkles, UserRound } from "lucide-react";
import { useAppStore } from "../../store/appStore";
import { relativeTime } from "../../utils/format";

const titles = {
  overview: ["대시보드", "관제 센터의 주요 현황을 한눈에 확인하세요"],
  assistant: ["AI 비서", "아이디어를 나누고 다음 단계를 찾아보세요"],
  activity: ["활동 기록", "작업 공간에서 수행한 기록을 투명하게 확인하세요"],
  analytics: ["분석", "사용량과 활동 추이를 살펴보세요"],
  settings: ["설정", "AETHER를 나에게 맞게 설정하세요"],
} as const;

interface Props {
  onOpenSearch: () => void;
  onOpenSidebar: () => void;
}

export function Topbar({ onOpenSearch, onOpenSidebar }: Props) {
  const currentPage = useAppStore((state) => state.currentPage);
  const logs = useAppStore((state) => state.logs);
  const setCurrentPage = useAppStore((state) => state.setCurrentPage);
  const profileName = useAppStore((state) => state.settings.profileName);
  const notificationsEnabled = useAppStore((state) => state.settings.notifications);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const title = titles[currentPage];
  const recent = logs.slice(0, 3);

  return (
    <header className="topbar">
      <div className="topbar-title">
        <button className="icon-button mobile-menu" aria-label="메뉴 열기" onClick={onOpenSidebar}><Menu size={19} /></button>
        <div><h1>{title[0]}</h1><p>{title[1]}</p></div>
      </div>
      <div className="topbar-actions">
        <button className="global-search" onClick={onOpenSearch}>
          <Search size={16} /><span>전체 검색...</span><kbd><span>⌘</span> K</kbd>
        </button>
        {notificationsEnabled && <div className="dropdown-wrap">
          <button className={`icon-button notification-button ${notificationOpen ? "selected" : ""}`} aria-label="알림" onClick={() => { setNotificationOpen(!notificationOpen); setProfileOpen(false); }}>
            <Bell size={18} />{logs.some((log) => log.source === "user") && <span className="notification-dot" />}
          </button>
          {notificationOpen && (
            <div className="popover notifications-popover">
              <div className="popover-heading"><div><strong>최근 활동</strong><span>작업 공간의 최신 기록</span></div><span className="tiny-count">{recent.length}</span></div>
              {recent.length ? recent.map((log) => (
                <button key={log.id} className="notification-item" onClick={() => { setCurrentPage("activity"); setNotificationOpen(false); }}>
                  <span className={`notification-mark ${log.source === "demo" ? "sample-mark" : ""}`}><Sparkles size={14} /></span>
                  <span><strong>{log.name}</strong><small>{log.source === "demo" ? "샘플 이벤트" : "내 활동"} · {relativeTime(log.timestamp)}</small></span>
                </button>
              )) : <div className="popover-empty">아직 활동 기록이 없습니다.</div>}
              <button className="popover-link" onClick={() => { setCurrentPage("activity"); setNotificationOpen(false); }}>전체 활동 보기</button>
            </div>
          )}
        </div>}
        <div className="topbar-status"><span className="status-dot" /><span>로컬 시스템 정상</span></div>
        <div className="dropdown-wrap profile-menu-wrap">
          <button className="topbar-profile" onClick={() => { setProfileOpen(!profileOpen); setNotificationOpen(false); }}>
            <div className="profile-avatar small">{profileName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div>
            <ChevronDown size={14} />
          </button>
          {profileOpen && (
            <div className="popover profile-popover">
              <div className="profile-popover-name"><div className="profile-avatar">{profileName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div><span><strong>{profileName}</strong><small>로컬 프로필</small></span></div>
              <button className="popover-menu-item" onClick={() => { setCurrentPage("settings"); setProfileOpen(false); }}><UserRound size={16} /> 프로필 설정</button>
              <button className="popover-menu-item" onClick={() => { setCurrentPage("settings"); setProfileOpen(false); }}><Settings2 size={16} /> 환경 설정</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
