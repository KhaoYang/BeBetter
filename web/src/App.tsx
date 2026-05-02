import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import AppLayout from './components/AppLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import Groups from './pages/Groups';
import BrowseGroups from './pages/BrowseGroups';
import CreateGroup from './pages/CreateGroup';
import GroupDetail from './pages/GroupDetail';

function ProtectedLayout() {
  const { token, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-paper flex items-center justify-center font-sans text-ink/60">Loading…</div>;
  if (!token) return <Navigate to="/login" replace />;
  return <AppLayout />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/groups/browse" element={<BrowseGroups />} />
        <Route path="/groups/new" element={<CreateGroup />} />
        <Route path="/groups/:id" element={<GroupDetail />} />
      </Route>
      <Route path="*" element={<div className="p-8">404 — Not Found</div>} />
    </Routes>
  );
}

export default App;
