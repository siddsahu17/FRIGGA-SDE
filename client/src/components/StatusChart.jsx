// Bar chart of how many applications are in each status.
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { STATUSES } from '../utils/constants.js';

/** @param {{ byStatus: Record<string, number> }} props counts from the stats endpoint */
export default function StatusChart({ byStatus }) {
  // Recharts reads `fill` from each entry, so every bar gets the colour of its status.
  const data = STATUSES.map(({ value, label }) => ({
    label,
    count: byStatus[value],
    fill: `var(--status-${value})`,
  }));

  // Horizontal bars leave room for long names.
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 32, bottom: 0, left: 0 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="label"
          width={140}
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--color-text-muted)', fontSize: 14 }}
        />
        <Tooltip
          cursor={{ fill: 'var(--color-surface-tint)' }}
          contentStyle={{ borderColor: 'var(--color-border)', borderRadius: 10 }}
          itemStyle={{ color: 'var(--color-text)' }}
        />
        <Bar
          dataKey="count"
          name="Applications"
          barSize={18}
          radius={[0, 4, 4, 0]}
          isAnimationActive={false}
        >
          <LabelList dataKey="count" position="right" fill="var(--color-text)" />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
