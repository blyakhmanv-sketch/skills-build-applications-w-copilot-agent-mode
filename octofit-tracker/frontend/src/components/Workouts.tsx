import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = { title: string; reason?: string; focus?: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    getJson<{ suggestions: Suggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => {
        setSuggestions(data.suggestions);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  if (status === 'loading') return <section><CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." /><p role="status">Loading workout suggestions...</p></section>;
  if (status === 'error') return <section><CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." /><p role="alert">Unable to load workout suggestions.</p></section>;
  if (!suggestions.length) return <section><CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." /><p>No workout suggestions available.</p></section>;
  return <section><CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." /><ul className="list-group">{suggestions.map((suggestion, index) => <li className="list-group-item" key={index}><strong>{suggestion.title}</strong>{suggestion.reason ? ` - ${suggestion.reason}` : ''}</li>)}</ul></section>;
}
