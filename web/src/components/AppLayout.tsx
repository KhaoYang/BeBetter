import { Outlet } from 'react-router-dom';
import NavBar from './NavBar';
import PageFrame from './PageFrame';

export default function AppLayout() {
  return (
    <PageFrame>
      <NavBar />
      <main>
        <Outlet />
      </main>
    </PageFrame>
  );
}
