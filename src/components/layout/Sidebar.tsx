import { motion } from "framer-motion";
import {
  Activity, BarChart3, Bot, ChevronLeft, Command, LayoutDashboard, Orbit, Settings2, Sparkles, X,
} from "lucide-react";
import type { PageId } from "../../types";
import { useAppStore } from "../../store/appStore";

const navItems: Array<{ id: PageId; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "대시보드", icon: LayoutDashboard },
  { id: "assistant", label: "AI 비서", icon: Bot },
  { id: "activity", label: "활동 기록", icon: Activity },
  { id: "analytics", label: "분석", icon: BarChart3 },
  { id: "settings", label: "설정", icon: Settings2 },
];

interface Props {
  mobileOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ mobileOpen, onClose }: Props) {
  const currentPage = useAppStore((state) => state.currentPage);
  const setCurrentPage = useAppStore((state) => state.setCurrentPage);
  const profileName = useAppStore((state) => state.settings.profileName);

  return (
    <>
      {mobileOpen && <button className="drawer-scrim" aria-label="메뉴 닫기" onClick={onClose} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><Orbit size={22} strokeWidth={1.8} /><span /></div>
          <div className="brand-name">AETHER<span>AI 통합 관제 센터</span></div>
          <button className="icon-button mobile-close" aria-label="메뉴 닫기" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="workspace-chip">
          <div className="workspace-avatar"><Sparkles size={15} /></div>
          <div><strong>개인 작업 공간</strong><span>브라우저 로컬 환경</span></div>
          <ChevronLeft size={15} className="workspace-chevron" />
        </div>

        <p className="nav-label">작업 공간</p>
        <nav className="sidebar-nav" aria-label="주요 메뉴">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${currentPage === id ? "active" : ""}`}
              onClick={() => { setCurrentPage(id); onClose(); }}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {id === "assistant" && <span className="nav-new">신규</span>}
              {currentPage === id && <motion.span layoutId="nav-indicator" className="nav-active-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="system-card-top"><span className="status-dot" /><span>로컬 시스템</span><span className="system-live">준비 완료</span></div>
            <div className="system-card-title">모든 시스템 정상</div>
            <div className="system-card-meta"><span>브라우저 실행 환경</span><span>100%</span></div>
            <div className="system-progress"><span /></div>
          </div>
          <button className="profile-row" onClick={() => { setCurrentPage("settings"); onClose(); }}>
            <div className="profile-avatar">{profileName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div>
            <div className="profile-copy"><strong>{profileName}</strong><span>지휘관</span></div>
            <Command size={14} className="profile-command" />
          </button>
        </div>
      </aside>
    </>
  );
}
