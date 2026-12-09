import type { ReactNode } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { UsageSample } from "../../types";

interface Props {
  title: string;
  subtitle: string;
  data: UsageSample[];
  dataKey: "requests" | "tokens" | "success";
  color: string;
  formatter?: (value: number) => string;
  icon: ReactNode;
  sampleEnabled: boolean;
}

export function AnalyticsChart({ title, subtitle, data, dataKey, color, formatter, icon, sampleEnabled }: Props) {
  return (
    <section className="panel analytics-chart-card">
      <div className="analytics-chart-title"><span className="analytics-icon" style={{ color }}>{icon}</span><div><h3>{title}</h3><p>{subtitle}</p></div><span className="sample-label">{sampleEnabled ? "샘플 + 로컬" : "로컬 데이터"}</span></div>
      {data.length ? <div className="analytics-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 9, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="rgba(144,159,190,.09)" strokeDasharray="3 5" />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#758099", fontSize: 10 }} interval="preserveStartEnd" dy={8} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: "#758099", fontSize: 10 }} tickFormatter={(value) => formatter?.(value) ?? String(value)} width={40} />
            <Tooltip content={<AnalyticsTooltip dataKey={dataKey} formatter={formatter} />} />
            <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: color, stroke: "#111725", strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div> : <div className="empty-state analytics-empty"><span>분석할 데이터가 없습니다.</span></div>}
    </section>
  );
}

function AnalyticsTooltip({ active, payload, label, dataKey, formatter }: { active?: boolean; payload?: Array<{ value: number }>; label?: string; dataKey: string; formatter?: (value: number) => string }) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value;
  const unit = dataKey === "success" ? "성공률" : dataKey === "tokens" ? "토큰" : "건";
  return <div className="chart-tooltip"><span>{label}</span><strong>{formatter?.(value) ?? value} {unit}</strong></div>;
}
