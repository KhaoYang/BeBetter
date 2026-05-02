import { useState, useEffect, useRef, type FormEvent } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import PillButton from '../components/PillButton';
import StickyNote from '../components/StickyNote';
import Toast from '../components/Toast';

type Community = {
  id: string;
  name: string;
  description: string;
  goal_template: string | null;
  member_count: number;
  owner_id: string;
};

type Submission = {
  id: string;
  user_id: string;
  community_id: string;
  filename: string;
  content_type: string;
  file_size: number;
  status: string;
  approvals_count: number;
  created_at: string;
};

type Vote = {
  id: string;
  user_id: string;
  submission_id: string;
  vote: string;
};

type Comment = {
  id: string;
  submission_id: string;
  author_id: string;
  body: string;
  created_at: string;
};

type Member = {
  user_id: string;
  username: string;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function SubmissionCard({
  submission,
  currentUserId,
  memberMap,
  onVoted,
}: {
  submission: Submission;
  currentUserId: string;
  memberMap: Record<string, string>;
  onVoted: (subId: string) => void;
}) {
  const [votes, setVotes] = useState<Vote[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [voting, setVoting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [votesLoaded, setVotesLoaded] = useState(false);

  useEffect(() => {
    api.get<Vote[]>(`/api/submissions/${submission.id}/votes`).then((vs) => {
      setVotes(vs);
      setHasVoted(vs.some((v) => v.user_id === currentUserId));
      setVotesLoaded(true);
    });
  }, [submission.id, currentUserId]);

  useEffect(() => {
    if (showComments) {
      api.get<Comment[]>(`/api/comments/${submission.id}`).then(setComments);
    }
  }, [showComments, submission.id]);

  async function handleVote(voteType: 'approve' | 'reject') {
    setVoting(true);
    try {
      const newVote = await api.post<Vote>(`/api/submissions/${submission.id}/votes`, { vote: voteType });
      setVotes((prev) => [...prev, newVote]);
      setHasVoted(true);
      onVoted(submission.id);
      setToast(voteType === 'approve' ? 'Approved!' : 'Rejected');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Vote failed');
    } finally {
      setVoting(false);
    }
  }

  async function handleComment(e: FormEvent) {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setSubmittingComment(true);
    try {
      const newComment = await api.post<Comment>(`/api/comments/${submission.id}`, {
        body: commentBody.trim(),
      });
      setComments((prev) => [...prev, newComment]);
      setCommentBody('');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Comment failed');
    } finally {
      setSubmittingComment(false);
    }
  }

  const isOwn = submission.user_id === currentUserId;
  const approvals = votes.filter((v) => v.vote === 'approve').length;
  const rejections = votes.filter((v) => v.vote === 'reject').length;

  const statusBadge =
    submission.status === 'validated'
      ? 'bg-note-green text-green-900'
      : submission.status === 'rejected'
        ? 'bg-note-pink text-red-900'
        : 'bg-note-yellow text-amber-900';

  const statusLabel =
    submission.status === 'validated'
      ? '✓ validated'
      : submission.status === 'rejected'
        ? '✗ rejected'
        : '⏳ pending';

  return (
    <div className="bg-note-cream shadow-note p-4 flex flex-col gap-3">
      {/* header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-display text-xl font-bold text-ink">
            {memberMap[submission.user_id] ?? 'Unknown user'}
          </p>
          <p className="font-sans text-xs text-ink/50">
            {formatDate(submission.created_at)} · {formatBytes(submission.file_size)}
          </p>
        </div>
        <span className={`font-sans text-xs font-bold px-3 py-1 rounded-full flex-shrink-0 ${statusBadge}`}>
          {statusLabel}
        </span>
      </div>

      {/* proof preview */}
      {submission.content_type.startsWith('image/') ? (
        <img
          src={`/uploads/${submission.filename}`}
          alt="Proof"
          className="w-full max-h-72 object-contain rounded bg-ink/5"
        />
      ) : (
        <a
          href={`/uploads/${submission.filename}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-sans text-xs text-accent hover:underline"
        >
          View file ↗
        </a>
      )}

      {/* voting row */}
      {votesLoaded && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="bg-note-green text-green-900 font-sans font-bold text-sm px-3 py-1 rounded-full">
            ✓ {approvals}
          </span>
          <span className="bg-note-pink text-red-900 font-sans font-bold text-sm px-3 py-1 rounded-full">
            ✗ {rejections}
          </span>

          {!isOwn && !hasVoted && submission.status === 'pending' && (
            <div className="flex gap-2 ml-1">
              <button
                onClick={() => handleVote('approve')}
                disabled={voting}
                className="bg-note-green text-green-900 font-sans text-sm font-bold px-4 py-1 rounded-full hover:brightness-95 disabled:opacity-50 transition-all border border-green-300/40"
              >
                Approve
              </button>
              <button
                onClick={() => handleVote('reject')}
                disabled={voting}
                className="bg-note-pink text-red-900 font-sans text-sm font-bold px-4 py-1 rounded-full hover:brightness-95 disabled:opacity-50 transition-all border border-red-300/40"
              >
                Reject
              </button>
            </div>
          )}
          {!isOwn && hasVoted && (
            <span className="font-sans text-xs text-ink/40 italic ml-1">You voted</span>
          )}
          {isOwn && (
            <span className="font-sans text-xs text-ink/40 italic ml-1">Your submission</span>
          )}
        </div>
      )}

      {/* comments toggle */}
      <button
        onClick={() => setShowComments((s) => !s)}
        className="font-sans text-xs text-accent hover:underline text-left"
      >
        {showComments ? 'Hide comments' : 'Show comments'}
      </button>

      {showComments && (
        <div className="flex flex-col gap-3 border-t border-ink/10 pt-3">
          {comments.length === 0 && (
            <p className="font-sans text-xs text-ink/50">No comments yet.</p>
          )}
          {comments.map((c) => (
            <div key={c.id} className="bg-white/50 rounded px-3 py-2">
              <span className="font-display text-base font-bold text-ink">
                {memberMap[c.author_id] ?? 'Unknown'}
              </span>
              <p className="font-sans text-sm text-ink/80">{c.body}</p>
              <span className="font-sans text-xs text-ink/40">
                {formatDate(c.created_at)}
              </span>
            </div>
          ))}
          <form onSubmit={handleComment} className="flex gap-2 mt-1">
            <input
              type="text"
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Add a comment…"
              className="flex-1 bg-white/70 border border-ink/20 rounded px-2 py-1 font-sans text-sm focus:outline-none focus:border-accent"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentBody.trim()}
              className="bg-accent text-white rounded-full px-4 py-1 font-sans text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              Post
            </button>
          </form>
        </div>
      )}

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [community, setCommunity] = useState<Community | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isMember, setIsMember] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!id) return;
    async function loadData() {
      setLoading(true);
      try {
        const [comm, mems, subs] = await Promise.all([
          api.get<Community>(`/api/communities/${id}`),
          api.get<Member[]>(`/api/communities/${id}/members`),
          api.get<Submission[]>(`/api/communities/${id}/submissions`),
        ]);
        setCommunity(comm);
        setMembers(mems);
        setSubmissions([...subs].reverse());
        setIsMember(mems.some((m) => m.user_id === user?.id));
      } catch {
        setToast('Failed to load group');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id, user?.id]);

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!uploadFile || !id) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append('file', uploadFile);
      const sub = await api.postForm<Submission>(
        `/api/submissions/?community_id=${id}`,
        form
      );
      setSubmissions((prev) => [sub, ...prev]);
      setUploadFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setToast('Proof uploaded!');
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  function handleVoted(subId: string) {
    api.get<Submission>(`/api/submissions/${subId}`).then((updated) => {
      setSubmissions((prev) => prev.map((s) => (s.id === subId ? updated : s)));
    });
  }

  const memberMap = Object.fromEntries(members.map((m) => [m.user_id, m.username]));

  if (loading || !user) {
    return <div className="p-8 font-sans text-ink/60">Loading…</div>;
  }

  if (!community) {
    return <div className="p-8 font-sans text-red-600">Group not found.</div>;
  }

  return (
    <div className="px-6 pt-8 max-w-2xl mx-auto pb-16">
      <div className="mb-6">
        <Link to="/groups" className="font-sans text-sm text-accent hover:underline">
          ← Back to Groups
        </Link>
      </div>

      {/* group info card */}
      <StickyNote color="bg-note-cream" rotate={-1} className="w-full mb-8">
        <h1 className="font-display text-4xl font-bold text-ink">{community.name}</h1>
        <p className="font-sans text-sm text-ink/70 mt-2">{community.description}</p>
        {community.goal_template && (
          <p className="font-sans text-xs text-ink/60 mt-2 italic">
            🎯 {community.goal_template}
          </p>
        )}
        <p className="font-sans text-xs text-ink/50 mt-2">
          {community.member_count} {community.member_count === 1 ? 'member' : 'members'}
        </p>
      </StickyNote>

      {/* upload form */}
      {isMember && (
        <form onSubmit={handleUpload} className="mb-8">
          <StickyNote color="bg-note-green" rotate={1} className="w-full">
            <h2 className="font-display text-2xl font-bold text-ink mb-3">Upload Proof</h2>
            <div className="flex gap-3 items-center flex-wrap">
              <input
                ref={fileInputRef}
                type="file"
                onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                className="font-sans text-sm flex-1 min-w-0 bg-white/60 rounded px-2 py-1"
              />
              <button
                type="submit"
                disabled={!uploadFile || uploading}
                className="bg-accent text-white rounded-full px-5 py-2 font-sans text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-opacity flex-shrink-0"
              >
                {uploading ? 'Uploading…' : 'Upload'}
              </button>
            </div>
          </StickyNote>
        </form>
      )}

      <h2 className="font-display text-3xl font-bold text-ink mb-4">
        Submissions ({submissions.length})
      </h2>

      {submissions.length === 0 ? (
        <p className="font-sans text-sm text-ink/60">
          {isMember
            ? 'No submissions yet. Be the first to upload proof!'
            : 'No submissions yet.'}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {submissions.map((sub) => (
            <SubmissionCard
              key={sub.id}
              submission={sub}
              currentUserId={user.id}
              memberMap={memberMap}
              onVoted={handleVoted}
            />
          ))}
        </div>
      )}

      <div className="mt-8">
        <PillButton variant="secondary" size="sm" to="/groups/browse">
          Browse more groups
        </PillButton>
      </div>

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
