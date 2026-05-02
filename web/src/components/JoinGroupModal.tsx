import { useState } from 'react';
import Modal from './Modal';
import StickyNote from './StickyNote';
import PillButton from './PillButton';

type JoinGroupModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onJoin: (groupName: string) => void;
};

export default function JoinGroupModal({
  isOpen,
  onClose,
  onJoin,
}: JoinGroupModalProps) {
  const [groupName, setGroupName] = useState('');

  function handleSubmit() {
    const trimmed = groupName.trim();
    if (!trimmed) return; // ignore empty 

    onJoin(trimmed);
    setGroupName(''); // reset
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <StickyNote color="bg-note-cream" rotate={-1} className="w-[420px]">
        <p className="font-sans text-base text-ink/70 mb-1">Tasks for today:</p>
        <h2 className="font-sans font-extrabold text-3xl text-ink mb-6">
          Join a Group!
        </h2>

        <label className="block">
          <span className="font-sans font-bold text-ink mr-2">Group name:</span>
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="name"
            autoFocus
            className="border-b border-ink/30 bg-transparent focus:outline-none focus:border-ink font-sans text-ink placeholder:text-ink/40 px-1"
          />
        </label>

        <div className="flex justify-end gap-3 mt-8">
          <PillButton variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </PillButton>
          <PillButton variant="primary" size="sm" onClick={handleSubmit}>
            Join!
          </PillButton>
        </div>
      </StickyNote>
    </Modal>
  );
}