import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import StickyNote from '../components/StickyNote';

export default function CreateGroup() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [goalTemplate, setGoalTemplate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const community = await api.post<{ id: string }>('/api/communities/', {
        name,
        description,
        goal_template: goalTemplate.trim() || null,
      });
      navigate(`/groups/${community.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create group');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="px-6 pt-12 flex justify-center pb-16">
      <div className="w-full max-w-md mt-4">
        <StickyNote color="bg-note-yellow" rotate={-1} className="w-full">
          <h1 className="font-display text-4xl font-bold text-ink mb-1">New Group</h1>
          <p className="font-sans text-sm text-ink/60 mb-6">Start a community around a shared goal.</p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-sans text-sm font-semibold text-ink/70">Group name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                placeholder="e.g. Morning Runners"
                className="bg-white/70 border border-ink/20 rounded px-3 py-2 font-sans text-sm focus:outline-none focus:border-accent focus:bg-white transition-colors"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-sans text-sm font-semibold text-ink/70">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={3}
                placeholder="What is this group about?"
                className="bg-white/70 border border-ink/20 rounded px-3 py-2 font-sans text-sm focus:outline-none focus:border-accent focus:bg-white transition-colors resize-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-sans text-sm font-semibold text-ink/70">
                Goal template <span className="text-ink/40 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={goalTemplate}
                onChange={(e) => setGoalTemplate(e.target.value)}
                placeholder="e.g. Run 5 km every day"
                className="bg-white/70 border border-ink/20 rounded px-3 py-2 font-sans text-sm focus:outline-none focus:border-accent focus:bg-white transition-colors"
              />
            </div>
            {error && (
              <p className="font-sans text-sm text-red-700 bg-note-pink px-3 py-2 rounded">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="bg-accent text-white rounded-full py-2 font-sans font-bold hover:opacity-90 disabled:opacity-50 transition-opacity mt-1"
            >
              {loading ? 'Creating…' : 'Create Group'}
            </button>
          </form>
        </StickyNote>
      </div>
    </div>
  );
}
