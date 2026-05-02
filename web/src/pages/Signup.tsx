import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import StickyNote from '../components/StickyNote';

export default function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post<{ access_token: string }>('/api/auth/register', {
        username,
        email,
        password,
      });
      login(res.access_token);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper bg-notebook flex items-center justify-center px-4">
      <div className="mt-8 w-full max-w-sm">
        <StickyNote color="bg-note-green" rotate={1} className="w-full">
          <h1 className="font-display text-4xl font-bold text-ink mb-1">Join BeBetter!</h1>
          <p className="font-sans text-sm text-ink/60 mb-6">Create your account and start improving.</p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-sans text-sm font-semibold text-ink/70">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={2}
                className="bg-white/70 border border-ink/20 rounded px-3 py-2 font-sans text-sm focus:outline-none focus:border-accent focus:bg-white transition-colors"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-sans text-sm font-semibold text-ink/70">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-white/70 border border-ink/20 rounded px-3 py-2 font-sans text-sm focus:outline-none focus:border-accent focus:bg-white transition-colors"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-sans text-sm font-semibold text-ink/70">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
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
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
          <p className="font-sans text-sm text-ink/60 mt-5 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-accent font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </StickyNote>
      </div>
    </div>
  );
}
