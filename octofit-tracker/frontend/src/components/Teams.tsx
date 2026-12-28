import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string; members?: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => {
        setTeams(data.teams);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  if (status === 'loading') return <section><CapabilityCard title="Teams" description="Manage teams and members." /><p role="status">Loading teams...</p></section>;
  if (status === 'error') return <section><CapabilityCard title="Teams" description="Manage teams and members." /><p role="alert">Unable to load teams.</p></section>;
  if (!teams.length) return <section><CapabilityCard title="Teams" description="Manage teams and members." /><p>No teams found.</p></section>;
  return <section><CapabilityCard title="Teams" description="Manage teams and members." /><ul className="list-group">{teams.map((team, index) => <li className="list-group-item" key={index}>{team.name}{team.members?.length ? ` - ${team.members.join(', ')}` : ''}</li>)}</ul></section>;
}
