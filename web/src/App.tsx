import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import Groups from './pages/Groups';
import BrowseGroups from './pages/BrowseGroups';
import CreateGroup from './pages/CreateGroup';
import GroupDetail from './pages/GroupDetail';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/groups" element={<Groups />} />
      <Route path="/groups/browse" element={<BrowseGroups />} />
      <Route path="/groups/new" element={<CreateGroup />} />
      <Route path="/groups/:id" element={<GroupDetail />} />
      <Route path="*" element={<div className="p-8">404 — Not Found</div>} />
    </Routes>
  );
}

export default App;