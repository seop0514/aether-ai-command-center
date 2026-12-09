import { ArrowUpRight, Bot, Cpu, FileBarChart2, type LucideIcon } from "lucide-react";
import type { ActivityLog } from "../../types";
import { formatDateTime, logName, relativeTime, sourceLabel, statusLabel, typeLabel } from "../../utils/format";

const icons: Record<string, LucideIcon> = { Assistant: Bot, Analytics: FileBarChart2, System: Cpu };

interface Props {
  logs: ActivityLog[];
  onSelect: (log: ActivityLog) => void;
  onViewAll: () => void;
  compact?: boolean;
}

export function ActivityList({ logs, onSelect, onViewAll, compact = false }: Props) {
  return (
    <section className={`panel activity-panel ${compact ? "activity-compact" : ""}`}>
      <div className="panel-heading">
        <div><h2>최근 활동</h2><p>작업 공간에서 일어난 일을 한눈에 확인하세요</p></div>
        <button className="text-button" onClick={onViewAll}>전체 보기 <ArrowUpRight size={14} /></button>
      </div>
      {logs.length ? (
        <div className="activity-list">
          {logs.slice(0, compact ? 5 : undefined).map((log) => {
            const Icon = icons[log.type] ?? Cpu;
            return (
              <button className="activity-row" key={log.id} onClick={() => onSelect(log)}>
                <span className={`activity-type-icon type-${log.type.toLowerCase()}`}><Icon size={16} /></span>
                <span className="activity-main"><strong>{logName(log.name)}</strong><span>{typeLabel(log.type)} <i />{log.source === "demo" ? <span className="sample-tag">샘플</span> : sourceLabel(log.source)}</span></span>
                <span className={`status-badge status-${log.status.toLowerCase()}`}><i />{statusLabel(log.status)}</span>
                <span className="activity-time" title={formatDateTime(log.timestamp)}>{relativeTime(log.timestamp)}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="empty-state"><div className="empty-icon"><Cpu size={19} /></div><strong>아직 활동이 없습니다</strong><span>AETHER를 사용하면 작업 기록이 이곳에 표시됩니다.</span></div>
      )}
    </section>
  );
}
