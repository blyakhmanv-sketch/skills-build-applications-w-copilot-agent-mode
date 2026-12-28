import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes?: number; points?: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => {
        setActivities(data.activities);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  if (status === 'loading') return <section><CapabilityCard title="Activities" description="Track student activity minutes and points." /><p role="status">Loading activities...</p></section>;
  if (status === 'error') return <section><CapabilityCard title="Activities" description="Track student activity minutes and points." /><p role="alert">Unable to load activities.</p></section>;
  if (!activities.length) return <section><CapabilityCard title="Activities" description="Track student activity minutes and points." /><p>No activities found.</p></section>;
  return <section><CapabilityCard title="Activities" description="Track student activity minutes and points." /><ul className="list-group">{activities.map((activity, index) => <li className="list-group-item" key={index}>{activity.type} - {activity.minutes ?? 0} minutes, {activity.points ?? 0} points</li>)}</ul></section>;
}
