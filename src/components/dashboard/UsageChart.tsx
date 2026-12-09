import { useMemo, useState } from "react";
import { Activity, ChevronDown } from "lucide-react";
import { CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Bar } from "recharts";
import { useAppStore } from "../../store/appStore";
import { compactNumber } from "../../utils/format";

export function UsageChart() {
  const samples = useAppStore((state) => state.demoUsage);
  const records = useAppStore((state) => state.usageRecords);
  const [metric, setMetric] = useState<"requests" | "tokens">("requests");

  const data = useMemo(() => {
    const result = samples.map((sample) => ({ ...sample }));
    records.forEach((record) => {
      const dayIndex = (new Date(record.timestamp).getDay() + 6) % 7;
      const item = result[dayIndex];
      if (item) {
        item.requests += 1;
        item.tokens += record.tokens;
      }
    });
    return result;
  }, [samples, records]);

  return (
    <section className="panel usage-chart-panel">
      <div className="panel-heading chart-panel-heading">
        <div><div className="section-eyebrow"><span className="eyebrow-dot" /> 사용량 분석</div><h2>AI 요청 추이</h2><p>최근 7일간의 사용량</p></div>
        <div className="chart-controls">
          <div className="segmented-control">
            <button className={metric === "requests" ? "active" : ""} onClick={() => setMetric("requests")}>요청</button>
            <button className={metric === "tokens" ? "active" : ""} onClick={() => setMetric("tokens")}>토큰</button>
          </div>
          <span className="chart-period">최근 7일 <ChevronDown size={14} /></span>
        </div>
      </div>
      <div className="chart-legend"><span><i className="legend-dot legend-blue" /> {metric === "requests" ? "요청" : "토큰"}</span><span><i className="legend-dot legend-purple" /> 추이</span></div>
      <div className="overview-chart">
        {data.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 16, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="usageGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.3} /><stop offset="100%" stopColor="#5B8CFF" stopOpacity={0.01} /></linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="rgba(144,159,190,.09)" strokeDasharray="3 5" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#758099", fontSize: 11 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#758099", fontSize: 11 }} tickFormatter={(value) => metric === "tokens" ? compactNumber(value) : value} />
              <Tooltip content={<ChartTooltip metric={metric} />} cursor={{ fill: "rgba(105,134,196,.06)" }} />
              <Bar dataKey={metric} fill="url(#usageGradient)" stroke="#5B8CFF" strokeWidth={1} radius={[5, 5, 0, 0]} maxBarSize={42} />
              <Line type="monotone" dataKey={metric} stroke="#A78BFA" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: "#A78BFA", stroke: "#111725", strokeWidth: 3 }} />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-state chart-empty"><div className="empty-icon"><Activity size={19} /></div><strong>사용량 데이터가 없습니다</strong><span>대화를 시작하면 첫 로컬 사용량이 기록됩니다.</span></div>
        )}
      </div>
      <div className="chart-note"><span className="chart-note-icon"><Activity size={13} /></span>{records.length ? `로컬 활동 ${records.length}건 · ` : ""}샘플 데이터는 설정에서 초기화할 수 있습니다.</div>
    </section>
  );
}

function ChartTooltip({ active, payload, label, metric }: { active?: boolean; payload?: Array<{ value: number }>; label?: string; metric: "requests" | "tokens" }) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value;
  return <div className="chart-tooltip"><span>{label}</span><strong>{metric === "tokens" ? value.toLocaleString("ko-KR") : value} {metric === "tokens" ? "토큰" : "건"}</strong></div>;
}
