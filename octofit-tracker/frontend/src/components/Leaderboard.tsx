import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Ranking[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then((data) => {
        setLeaderboard(data.leaderboard);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  if (status === 'loading') return <section><CapabilityCard title="Leaderboard" description="Compare team point totals." /><p role="status">Loading leaderboard...</p></section>;
  if (status === 'error') return <section><CapabilityCard title="Leaderboard" description="Compare team point totals." /><p role="alert">Unable to load leaderboard.</p></section>;
  if (!leaderboard.length) return <section><CapabilityCard title="Leaderboard" description="Compare team point totals." /><p>No leaderboard rankings available.</p></section>;
  return <section><CapabilityCard title="Leaderboard" description="Compare team point totals." /><ol className="list-group list-group-numbered">{leaderboard.map((entry) => <li className="list-group-item" key={entry.rank}>{entry.teamName}: {entry.totalPoints} points</li>)}</ol></section>;
}
