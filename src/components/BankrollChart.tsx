import { useMemo } from 'react';
import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { Session } from '../lib/types';

interface Props {
  sessions: Session[];
}

export function BankrollChart({ sessions }: Props) {
  const data = useMemo(() => {
    const sorted = [...sessions].sort((a, b) => a.endedAt - b.endedAt);
    let cum = 0;
    return sorted.map(s => {
      cum += s.cashOut - s.buyIn;
      return {
        t: new Date(s.endedAt).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric'
        }),
        pl: Number(cum.toFixed(2))
      };
    });
  }, [sessions]);

  if (!data.length) {
    return (
      <div className="chart-empty">
        No data yet — log a session to see your bankroll over time.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={160}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#94a3b8' }} />
        <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} width={36} />
        <Tooltip
          contentStyle={{
            background: '#0f172a',
            border: '1px solid #334155',
            borderRadius: 8,
            fontSize: 12
          }}
          labelStyle={{ color: '#e2e8f0' }}
          itemStyle={{ color: '#22c55e' }}
          formatter={(v: number) => [v.toFixed(2), 'P/L']}
        />
        <ReferenceLine y={0} stroke="#475569" strokeDasharray="3 3" />
        <Line
          type="monotone"
          dataKey="pl"
          stroke="#22c55e"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
