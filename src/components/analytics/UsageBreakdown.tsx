import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { UsageRecord } from "../../types";
import { compactNumber } from "../../utils/format";

const colors = ["#5B8CFF", "#A78BFA", "#36D6FF", "#36DFA0", "#FFB86B"];

export function UsageBreakdown({ records, sampleEnabled }: { records: UsageRecord[]; sampleEnabled: boolean }) {
  const sample = [{ name: "AI 비서", value: 48 }, { name: "분석", value: 24 }, { name: "시스템", value: 18 }, { name: "기타", value: 10 }];
  const totalUser = records.length;
  const data = totalUser
    ? [{ name: "내 AI 비서 사용", value: totalUser }, ...(sampleEnabled ? sample.map((item) => ({ name: `${item.name} · 샘플`, value: item.value })) : [])]
    : sampleEnabled ? sample : [];
  return (
    <section className="panel breakdown-panel">
      <div className="analytics-chart-title"><span className="analytics-icon" style={{ color: "#A78BFA" }}><span className="breakdown-ring-icon" /></span><div><h3>항목별 사용 비율</h3><p>기록된 활동의 비중</p></div><span className="sample-label">출처 구분</span></div>
      <div className="breakdown-content">
        <div className="breakdown-chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={54} outerRadius={76} paddingAngle={3} stroke="none">{data.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}</Pie>
              <Tooltip formatter={(value, name) => [totalUser && name === "내 AI 비서 사용" ? `${value}건` : `${value}%`, name]} contentStyle={{ background: "#151c2b", border: "1px solid #28334a", borderRadius: 10, color: "#f5f7ff", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="breakdown-chart-center"><strong>{totalUser ? totalUser : sampleEnabled ? "4" : "0"}</strong><span>{totalUser ? "로컬" : sampleEnabled ? "샘플" : "비어 있음"}</span></div>
        </div>
        <div className="breakdown-legend">
          {data.map((item, index) => <div key={item.name}><span><i style={{ background: colors[index % colors.length] }} />{item.name}</span><strong>{totalUser && index === 0 ? compactNumber(totalUser) : `${item.value}%`}</strong></div>)}
        </div>
      </div>
      <p className="breakdown-note">{sampleEnabled ? "샘플 비율은 예시이며, 내 로컬 요청은 별도로 표시됩니다." : "샘플 항목이 없습니다. 내 로컬 요청을 표시합니다."}</p>
    </section>
  );
}
