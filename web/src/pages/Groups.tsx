import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import StickyNote from '../components/StickyNote';
import PillButton from '../components/PillButton';
import JoinGroupModal from '../components/JoinGroupModal';
import Toast from '../components/Toast';
import type { Group, AppOutletContext } from '../components/AppLayout';

export default function Groups() {
  const navigate = useNavigate();
  const { groups, setGroups } = useOutletContext<AppOutletContext>();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const NOTE_COLORS = [
  'bg-note-green',
  'bg-note-blue',
  'bg-note-yellow',
  'bg-note-pink',
  'bg-note-cream',
];

function handleJoin(groupName: string) {
  const randomColor = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];

  const newGroup: Group = {
    id: `group-${Date.now()}`,
    name: groupName,
    color: randomColor,
    rotate: Math.floor(Math.random() * 7) - 3,
  };
  setGroups((prev) => [...prev, newGroup]);
  setToastMessage(`Joined ${groupName}!`);
}

  function handleLeave(group: Group) {
    setGroups((prev) => prev.filter((g) => g.id !== group.id));
    setToastMessage(`Left ${group.name}`);
  }

  return (
    <div className="px-6 pt-12 flex flex-col items-center gap-10">
      <PillButton size="lg" onClick={() => setIsModalOpen(true)}>
        Join a Group!
      </PillButton>

      <div className="flex flex-wrap justify-center gap-10 mt-4 max-w-5xl">
        {groups.map((group) => (
          <div key={group.id} className="flex flex-col items-center gap-3">
            <button
              onClick={() => navigate(`/groups/${group.id}`)}
              aria-label={`Open ${group.name}`}
              className="block"
            >
              <StickyNote
                color={group.color}
                rotate={group.rotate}
                className="w-40 h-44 flex items-center justify-center"
              >
                <span className="font-sans font-bold text-ink text-xl">
                  {group.name}
                </span>
              </StickyNote>
            </button>

            <PillButton
              variant="secondary"
              size="sm"
              onClick={() => handleLeave(group)}
            >
              Leave
            </PillButton>
          </div>
        ))}

        {groups.length === 0 && (
          <p className="font-sans text-ink/60 mt-12">
            No groups yet. Click "Join a Group!" to get started.
          </p>
        )}
      </div>

      <JoinGroupModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onJoin={handleJoin}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}