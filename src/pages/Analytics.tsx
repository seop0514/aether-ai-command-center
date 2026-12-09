import { useMemo, useState } from "react";
import { Activity, CheckCircle2, Clock3, Layers3, MessageSquareText } from "lucide-react";
import { AnalyticsChart } from "../components/analytics/AnalyticsChart";
import { UsageBreakdown } from "../components/analytics/UsageBreakdown";
import { useAppStore } from "../store/appStore";
import type { UsageSample } from "../types";
import { compactNumber } from "../utils/format";

type Range = 7 | 30 | 90;
const demoTotals = { requests: 1248, tokens: 842300, success: 97.2, responseTime: 1.24 };
const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

export function Analytics() {
  const [range, setRange] = useState<Range>(7);
  const samples = useAppStore((state) => state.demoUsage);
  const records = useAppStore((state) => state.usageRecords);
  const demoEnabled = samples.length > 0;
  const totals = demoEnabled ? demoTotals : { requests: 0, tokens: 0, success: 0, responseTime: 0 };

  const data = useMemo<UsageSample[]>(() => {
    if (!samples.length && !records.length) return [];
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - range + 1);
    const result: UsageSample[] = [];
    for (let index = 0; index < range; index += 1) {
      const date = new Date(fromDate);
      date.setDate(fromDate.getDate() + index);
      const daySeed = samples.find((item) => item.day === weekdays[date.getDay()]);
      const userRecords = records.filter((record) => new Date(record.timestamp).toDateString() === date.toDateString());
      const scale = range === 7 ? 1 : range === 30 ? 0.78 : 0.66;
      result.push({
        day: range === 7 ? weekdays[date.getDay()] : date.toLocaleDateString("ko-KR", { month: "numeric", day: "numeric" }),
        requests: Math.round((daySeed?.requests ?? 0) * scale + userRecords.length),
        tokens: Math.round((daySeed?.tokens ?? 0) * scale + userRecords.reduce((total, item) => total + item.tokens, 0)),
        success: userRecords.length
          ? Math.round(
              (((daySeed?.success ?? 0) * (daySeed?.requests ?? 0)) +
                userRecords.filter((record) => record.success).length * 100) /
                ((daySeed?.requests ?? 0) + userRecords.length),
            )
          : (daySeed?.success ?? 0),
      });
    }
    return result;
  }, [range, samples, records]);

  const requestTotal = totals.requests + records.length;
  const tokenTotal = totals.tokens + records.reduce((total, item) => total + item.tokens, 0);
  const success = records.length
    ? (demoEnabled ? (totals.success * totals.requests + records.filter((record) => record.success).length * 100) / requestTotal : records.filter((record) => record.success).length / records.length * 100)
    : totals.success;

  return (
    <div className="analytics-page">
      <div className="page-heading-row">
        <div><span className="section-eyebrow"><span className="eyebrow-dot" /> 데이터 분석</span><h2>사용 흐름을 한눈에 파악하세요.</h2><p>샘플 분석과 내 로컬 활동을 구분해 표시합니다.</p></div>
        <label className="range-select-wrap"><span>조회 기간</span><select value={range} onChange={(event) => setRange(Number(event.target.value) as Range)}><option value={7}>최근 7일</option><option value={30}>최근 30일</option><option value={90}>최근 90일</option></select></label>
      </div>

      <div className="analytics-stat-grid">
        <AnalyticsStat icon={<MessageSquareText size={17} />} label="총 요청 수" value={compactNumber(requestTotal)} footnote={records.length ? `로컬 ${records.length}건 · ${demoEnabled ? "나머지는 샘플" : "로컬 기록만"}` : demoEnabled ? "예시용 샘플 합계" : "기록된 요청 없음"} color="blue" />
        <AnalyticsStat icon={<Clock3 size={17} />} label="평균 응답 시간" value={records.length ? `${((totals.responseTime * totals.requests + records.reduce((total, item) => total + item.responseTime / 1000, 0)) / requestTotal).toFixed(2)}초` : totals.responseTime ? `${totals.responseTime}초` : "—"} footnote={records.length ? "샘플 기준값 + 로컬 기록" : demoEnabled ? "예시용 샘플 평균" : "응답 기록 없음"} color="purple" />
        <AnalyticsStat icon={<CheckCircle2 size={17} />} label="성공률" value={success ? `${success.toFixed(1)}%` : "—"} footnote={records.length ? "내 로컬 요청 포함" : demoEnabled ? "예시용 샘플 성공률" : "응답 기록 없음"} color="green" />
        <AnalyticsStat icon={<Layers3 size={17} />} label="총 토큰" value={compactNumber(tokenTotal)} footnote={records.length ? `로컬 토큰 ${compactNumber(records.reduce((total, item) => total + item.tokens, 0))}` : demoEnabled ? "예시용 샘플 합계" : "기록된 토큰 없음"} color="cyan" />
      </div>

      <div className="analytics-source-banner"><Activity size={15} /><span><strong>데이터 출처 안내.</strong> {demoEnabled ? "차트는 샘플 패턴과 내 로컬 기록을 함께 보여줍니다. 샘플은 실제 AI 서비스 사용량이 아닙니다." : "차트에는 브라우저에 저장된 내 활동만 표시됩니다."}</span><span className="source-count">로컬 활동 {records.length}건</span></div>

      <div className="analytics-grid">
        <AnalyticsChart title="일별 요청 수" subtitle={`하루 요청 건수 · ${range}일 기준`} data={data} dataKey="requests" color="#5B8CFF" icon={<MessageSquareText size={16} />} sampleEnabled={demoEnabled} />
        <AnalyticsChart title="토큰 사용량" subtitle={`하루 토큰 사용량 · ${range}일 기준`} data={data} dataKey="tokens" color="#A78BFA" formatter={compactNumber} icon={<Layers3 size={16} />} sampleEnabled={demoEnabled} />
        <AnalyticsChart title="요청 성공률" subtitle={demoEnabled ? "샘플 성공 추이와 로컬 요청" : "로컬 요청 성공률"} data={data} dataKey="success" color="#36DFA0" formatter={(value) => `${value}%`} icon={<CheckCircle2 size={16} />} sampleEnabled={demoEnabled} />
        <UsageBreakdown records={records} sampleEnabled={demoEnabled} />
      </div>
    </div>
  );
}

function AnalyticsStat({ icon, label, value, footnote, color }: { icon: React.ReactNode; label: string; value: string; footnote: string; color: string }) {
  return <article className="panel analytics-stat"><div className={`analytics-stat-icon stat-icon-${color}`}>{icon}</div><span className="analytics-stat-label">{label}</span><strong>{value}</strong><span className="analytics-stat-footnote">{footnote}</span></article>;
}
