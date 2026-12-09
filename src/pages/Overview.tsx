import { useState } from "react";
import { Activity, ArrowUpRight, Bot, Coins, Layers3, Sparkles, Zap } from "lucide-react";
import { ActivityList } from "../components/dashboard/ActivityList";
import { StatCard } from "../components/dashboard/StatCard";
import { UsageChart } from "../components/dashboard/UsageChart";
import { Button } from "../components/common/Button";
import { Modal } from "../components/common/Modal";
import { useAppStore } from "../store/appStore";
import type { ActivityLog } from "../types";
import { compactNumber, formatDateTime, logDetails, logName, sourceLabel, statusLabel, typeLabel } from "../utils/format";

const demoTotals = { requests: 1248, tokens: 842300, cost: 18.42, sessions: 3 };

interface Props { onNavigate: (page: "assistant" | "activity" | "analytics") => void }

export function Overview({ onNavigate }: Props) {
  const logs = useAppStore((state) => state.logs);
  const records = useAppStore((state) => state.usageRecords);
  const demoUsage = useAppStore((state) => state.demoUsage);
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);
  const demoEnabled = demoUsage.length > 0;
  const totals = demoEnabled ? demoTotals : { requests: 0, tokens: 0, cost: 0, sessions: 0 };
  const userTokens = records.reduce((total, item) => total + item.tokens, 0);
  const userCost = userTokens * 0.00002;
  const realLabel = records.length
    ? `전체 ${compactNumber(totals.requests + records.length)}건 · 로컬 ${records.length}건`
    : demoEnabled ? `샘플 기준 ${compactNumber(totals.requests)}건` : "기록된 요청이 없습니다";

  return (
    <div className="overview-page">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <div className="welcome-eyebrow"><span className="welcome-pulse" /> AI 통합 관제 센터 <span className="eyebrow-divider">/</span> {new Date().toLocaleDateString("ko-KR", { weekday: "long", month: "long", day: "numeric" }).toUpperCase()}</div>
          <h2>다시 오신 것을 환영합니다, 지휘관님<span>.</span></h2>
          <p>AI 통합 관제 센터가 준비되었습니다.</p>
          <div className="welcome-actions">
            <Button variant="primary" icon={<Sparkles size={15} />} onClick={() => onNavigate("assistant")}>대화 시작하기</Button>
            <button className="welcome-secondary" onClick={() => onNavigate("analytics")}>분석 살펴보기 <ArrowUpRight size={14} /></button>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="orbit orbit-outer" /><div className="orbit orbit-middle" /><div className="orbit orbit-inner" />
          <div className="orbit-core"><Sparkles size={24} /></div><span className="orbit-star star-one">✦</span><span className="orbit-star star-two">·</span><span className="orbit-star star-three">✧</span>
          <div className="art-caption"><span>핵심 시스템</span><strong>온라인 <i /></strong></div>
        </div>
      </section>

      <div className="section-title-row">
        <div><h2>작업 공간 개요</h2><p>저장된 데이터를 바탕으로 주요 지표를 보여드립니다.</p></div>
        <span className="data-origin"><span className="data-origin-dot" /> 샘플 기준값 + 내 활동</span>
      </div>

      <section className="stats-grid">
        <StatCard label="총 요청 수" value={compactNumber(totals.requests + records.length)} change={records.length ? `+${records.length} 로컬` : demoEnabled ? "+12.8%" : "데이터 없음"} description={records.length ? "사용 시작 이후" : demoEnabled ? "샘플 기준값" : "아직 활동이 없습니다"} icon={<Zap size={17} />} color="blue" sparkline={demoEnabled ? [25, 37, 32, 47, 42, 61, 67] : undefined} />
        <StatCard label="총 토큰" value={compactNumber(totals.tokens + userTokens)} change={records.length ? `+${compactNumber(userTokens)} 로컬` : demoEnabled ? "+8.2%" : "데이터 없음"} description={records.length ? "내 로컬 사용량" : demoEnabled ? "샘플 기준값" : "아직 활동이 없습니다"} icon={<Layers3 size={17} />} color="purple" sparkline={demoEnabled ? [30, 42, 35, 52, 47, 64, 72] : undefined} />
        <StatCard label="예상 비용 (USD)" value={`$${(totals.cost + userCost).toFixed(2)}`} change={records.length ? `+$${userCost.toFixed(3)} 로컬` : demoEnabled ? "−4.3%" : "데이터 없음"} positive={!records.length} description={records.length ? "토큰 기반 추정치" : demoEnabled ? "샘플 추정치" : "아직 활동이 없습니다"} icon={<Coins size={17} />} color="cyan" sparkline={demoEnabled ? [53, 47, 59, 42, 45, 33, 30] : undefined} />
        <StatCard label="활성 세션" value={records.length ? "1" : String(totals.sessions)} change={records.length ? "현재 브라우저" : demoEnabled ? "샘플" : "데이터 없음"} description={records.length ? "로컬 세션" : demoEnabled ? "데모 세션" : "활성 세션 없음"} icon={<Bot size={17} />} color="green" sparkline={demoEnabled ? [24, 24, 43, 43, 36, 58, 58] : undefined} />
      </section>

      <section className="overview-main-grid">
        <UsageChart />
        <aside className="panel token-panel">
          <div className="panel-heading"><div><div className="section-eyebrow"><span className="eyebrow-dot purple-dot" /> 토큰 사용량</div><h2>사용량 요약</h2><p>현재 로컬 활동을 한눈에 확인하세요</p></div><button className="mini-icon-button" title="분석 보기" onClick={() => onNavigate("analytics")}><ArrowUpRight size={15} /></button></div>
          <div className="token-hero"><div className="token-ring"><div><strong>{compactNumber(totals.tokens + userTokens)}</strong><span>전체 토큰</span></div></div></div>
          <div className="token-breakdown">
            {demoEnabled && <>
              <div><span className="breakdown-label"><i className="breakdown-dot blue-breakdown" /> 샘플 입력 토큰</span><strong>{compactNumber(Math.round(totals.tokens * 0.62))}</strong></div>
              <div><span className="breakdown-label"><i className="breakdown-dot purple-breakdown" /> 샘플 출력 토큰</span><strong>{compactNumber(Math.round(totals.tokens * 0.38))}</strong></div>
            </>}
            {records.length > 0 && <div><span className="breakdown-label"><i className="breakdown-dot local-breakdown" /> 내 로컬 사용량</span><strong>{compactNumber(userTokens)}</strong></div>}
            {!demoEnabled && !records.length && <div className="token-empty-note">대화를 시작하면 사용량이 여기에 표시됩니다.</div>}
          </div>
          <div className="token-footnote"><Activity size={13} />{records.length ? "로컬 활동 · AI 서비스 미연결" : demoEnabled ? "예시용 샘플 데이터" : "기록된 사용량 없음"}<button onClick={() => onNavigate("analytics")}>상세 보기 <ArrowUpRight size={12} /></button></div>
        </aside>
      </section>

      <ActivityList logs={logs} onSelect={setSelectedLog} onViewAll={() => onNavigate("activity")} compact />
      <div className="overview-source-note">{realLabel}{demoEnabled ? " · 샘플 지표이며 실제 AI 서비스 사용량이 아닙니다." : " · 데모 데이터가 없습니다."}</div>

      <Modal open={!!selectedLog} onClose={() => setSelectedLog(null)} title="활동 상세 정보" description="작업 공간에 기록된 활동입니다">
        {selectedLog && <div className="detail-content">
          <div className="detail-title"><span className={`activity-type-icon type-${selectedLog.type.toLowerCase()}`}><Activity size={16} /></span><div><strong>{logName(selectedLog.name)}</strong><span className="source-badge">{sourceLabel(selectedLog.source)}</span></div></div>
          <div className="detail-grid"><span>유형<strong>{typeLabel(selectedLog.type)}</strong></span><span>상태<strong className={`detail-status-${selectedLog.status.toLowerCase()}`}>{statusLabel(selectedLog.status)}</strong></span><span>시간<strong>{formatDateTime(selectedLog.timestamp)}</strong></span><span>소요 시간<strong>{selectedLog.duration ? `${selectedLog.duration}밀리초` : "—"}</strong></span></div>
          <p className="detail-description">{logDetails(selectedLog.details)}</p>
        </div>}
      </Modal>
    </div>
  );
}
