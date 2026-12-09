import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

interface Props {
  label: string;
  value: string;
  change: string;
  positive?: boolean;
  description: string;
  icon: ReactNode;
  color: "blue" | "purple" | "cyan" | "green";
  sparkline?: number[];
}

export function StatCard({ label, value, change, positive = true, description, icon, color, sparkline }: Props) {
  return (
    <article className={`stat-card stat-${color}`}>
      <div className="stat-card-top"><div className="stat-icon">{icon}</div><span className="stat-period">이전 기간 대비</span></div>
      <p className="stat-label">{label}</p>
      <div className="stat-value-row"><strong className="stat-value">{value}</strong>{sparkline && <MiniSparkline data={sparkline} />}</div>
      <div className="stat-card-bottom">
        <span className={`stat-change ${positive ? "change-up" : "change-down"}`}>{positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{change}</span>
        <span className="stat-description">{description}</span>
      </div>
    </article>
  );
}

function MiniSparkline({ data }: { data: number[] }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const points = data.map((value, index) => `${(index / (data.length - 1)) * 72},${25 - ((value - min) / (max - min || 1)) * 20}`).join(" ");
  return <svg className="mini-sparkline" viewBox="0 0 72 28" aria-hidden="true"><polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
