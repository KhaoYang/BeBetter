import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import NavBar from './NavBar';
import PageFrame from './PageFrame';

export type Group = {
  id: string;
  name: string;
  color: string;
  rotate: number;
};

const initialGroups: Group[] = [
  { id: 'group-1', name: 'Group 1', color: 'bg-note-green', rotate: -3 },
  { id: 'group-2', name: 'Group 2', color: 'bg-note-blue', rotate: 2 },
  { id: 'group-3', name: 'Group 3', color: 'bg-note-yellow', rotate: -1 },
];

export type AppOutletContext = {
  groups: Group[];
  setGroups: React.Dispatch<React.SetStateAction<Group[]>>;
};

export default function AppLayout() {
  const [groups, setGroups] = useState<Group[]>(initialGroups);

  const context: AppOutletContext = { groups, setGroups };

  return (
    <PageFrame>
      <NavBar />
      <main>
        <Outlet context={context} />
      </main>
    </PageFrame>
  );
}