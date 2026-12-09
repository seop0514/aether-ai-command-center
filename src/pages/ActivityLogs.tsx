import { useMemo, useState } from "react";
import { ArrowDownWideNarrow, ArrowUpNarrowWide, CalendarClock, Search, SlidersHorizontal, Trash2 } from "lucide-react";
import { Button } from "../components/common/Button";
import { Modal } from "../components/common/Modal";
import { useAppStore } from "../store/appStore";
import type { ActivityLog } from "../types";
import { formatDateTime, logDetails, logName, sourceLabel, statusLabel, typeLabel } from "../utils/format";

export function ActivityLogs() {
  const logs = useAppStore((state) => state.logs);
  const clearLogs = useAppStore((state) => state.clearLogs);
  const showToast = useAppStore((state) => state.showToast);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [sortNewest, setSortNewest] = useState(true);
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const types = useMemo(() => [...new Set(logs.map((log) => log.type))], [logs]);
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return logs.filter((log) => {
      const matchesSearch = !search || `${logName(log.name)} ${typeLabel(log.type)} ${logDetails(log.details)} ${statusLabel(log.status)}`.toLowerCase().includes(search);
      return matchesSearch && (status === "all" || log.status === status) && (type === "all" || log.type === type);
    }).sort((a, b) => sortNewest
      ? new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      : new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [logs, query, status, type, sortNewest]);

  const clear = () => {
    clearLogs();
    setConfirmClear(false);
    showToast("활동 기록을 삭제했습니다.", "info");
  };

  return (
    <div className="activity-page">
      <div className="page-heading-row">
        <div><span className="section-eyebrow"><span className="eyebrow-dot" /> 작업 공간 기록</span><h2>모든 활동을 투명하게 확인하세요.</h2><p>내 활동과 샘플 이벤트를 구분해 살펴볼 수 있습니다.</p></div>
        <Button variant="secondary" icon={<Trash2 size={15} />} className="clear-logs-button" onClick={() => setConfirmClear(true)} disabled={!logs.length}>기록 삭제</Button>
      </div>

      <div className="activity-summary-row">
        <div className="activity-summary"><span className="summary-icon"><CalendarClock size={16} /></span><span><strong>{filtered.length}</strong><small>표시 중인 이벤트</small></span></div>
        <div className="activity-summary-note"><span className="legend-pill"><i className="legend-user" />내 활동</span><span className="legend-pill"><i className="legend-sample" />샘플 이벤트</span></div>
      </div>

      <section className="panel log-table-panel">
        <div className="log-toolbar">
          <label className="log-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="활동 검색..." /></label>
          <div className="log-filters"><SlidersHorizontal size={15} />
            <select aria-label="상태 필터" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">전체 상태</option><option value="Success">성공</option><option value="Running">실행 중</option><option value="Failed">실패</option></select>
            <select aria-label="유형 필터" value={type} onChange={(event) => setType(event.target.value)}><option value="all">전체 유형</option>{types.map((item) => <option key={item} value={item}>{typeLabel(item)}</option>)}</select>
          </div>
          <button className="sort-button" onClick={() => setSortNewest(!sortNewest)}>{sortNewest ? <ArrowDownWideNarrow size={15} /> : <ArrowUpNarrowWide size={15} />}{sortNewest ? "최신순" : "오래된순"}</button>
        </div>
        {filtered.length ? (
          <div className="logs-table-wrap">
            <table className="logs-table">
              <thead><tr><th>활동</th><th>유형</th><th>상태</th><th>출처</th><th>시간</th><th><span className="sr-only">상세 정보</span></th></tr></thead>
              <tbody>{filtered.map((log) => <tr key={log.id} onClick={() => setSelectedLog(log)}>
                <td><button className="log-title-button"><strong>{logName(log.name)}</strong><small>{logDetails(log.details)}</small></button></td>
                <td><span className="type-label">{typeLabel(log.type)}</span></td>
                <td><span className={`status-badge status-${log.status.toLowerCase()}`}><i />{statusLabel(log.status)}</span></td>
                <td><span className={`source-badge ${log.source === "demo" ? "source-demo" : "source-user"}`}>{sourceLabel(log.source)}</span></td>
                <td><span className="table-time">{formatDateTime(log.timestamp)}</span></td>
                <td><span className="row-detail-arrow">↗</span></td>
              </tr>)}</tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state logs-empty"><div className="empty-icon"><Search size={18} /></div><strong>{logs.length ? "일치하는 이벤트가 없습니다" : "기록된 활동이 없습니다"}</strong><span>{logs.length ? "검색어나 필터를 변경해 보세요." : "AETHER에서 수행한 작업이 여기에 표시됩니다."}</span>{(query || status !== "all" || type !== "all") && <button className="text-button" onClick={() => { setQuery(""); setStatus("all"); setType("all"); }}>필터 초기화</button>}</div>
        )}
        <div className="table-footer"><span>전체 <strong>{logs.length}</strong>건 중 <strong>{filtered.length}</strong>건 표시</span><span>이 브라우저에 저장됨</span></div>
      </section>

      <Modal open={!!selectedLog} onClose={() => setSelectedLog(null)} title="활동 상세 정보" description="이벤트의 상세 내용입니다">
        {selectedLog && <LogDetail log={selectedLog} />}
      </Modal>
      <Modal open={confirmClear} onClose={() => setConfirmClear(false)} title="활동 기록을 삭제할까요?" description="샘플 이벤트와 이 브라우저에 저장된 활동 기록이 모두 삭제됩니다.">
        <div className="confirm-actions"><Button variant="ghost" onClick={() => setConfirmClear(false)}>취소</Button><Button variant="danger" icon={<Trash2 size={15} />} onClick={clear}>기록 삭제</Button></div>
      </Modal>
    </div>
  );
}

function LogDetail({ log }: { log: ActivityLog }) {
  return <div className="detail-content">
    <div className="detail-title"><span className="activity-type-icon"><CalendarClock size={16} /></span><div><strong>{logName(log.name)}</strong><span className={`source-badge ${log.source === "demo" ? "source-demo" : "source-user"}`}>{sourceLabel(log.source)}</span></div></div>
    <div className="detail-grid"><span>유형<strong>{typeLabel(log.type)}</strong></span><span>상태<strong className={`detail-status-${log.status.toLowerCase()}`}>{statusLabel(log.status)}</strong></span><span>시간<strong>{formatDateTime(log.timestamp)}</strong></span><span>소요 시간<strong>{log.duration ? `${log.duration}밀리초` : "—"}</strong></span></div>
    <p className="detail-description">{logDetails(log.details)}</p>
  </div>;
}
