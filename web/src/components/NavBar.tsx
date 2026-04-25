import { Link, useLocation } from 'react-router-dom';

type TabProps = {
  to: string;
  label: string;
  active: boolean;
  activeBg: string;
};

function NavTab({ to, label, active, activeBg }: TabProps) {
  return (
    <Link
      to={to}
      className={`relative px-5 py-2 rounded-full font-sans text-sm transition-colors ${
        active ? `${activeBg} text-ink` : 'text-ink/70 hover:bg-ink/5'
      }`}
    >
      {label}
      {active && (
        <span
          className="absolute -top-2 -right-2 text-base"
          aria-hidden="true"
        >
          📌
        </span>
      )}
    </Link>
  );
}

export default function NavBar() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isGroups = pathname.startsWith('/groups');

  return (
    <nav className="bg-white border-b border-ink/10 px-4 py-3 flex items-center justify-between">
      <div className="flex gap-2 flex-1 justify-center">
        <NavTab to="/" label="Home" active={isHome} activeBg="bg-nav-pink" />
        <NavTab to="/groups" label="Groups" active={isGroups} activeBg="bg-nav-blue" />
      </div>

      <Link
        to="/profile"
        className="w-9 h-9 rounded-full bg-ink/10 flex items-center justify-center text-ink"
        aria-label="Profile"
      >
        <span className="text-xs font-semibold">ME</span>
      </Link>
    </nav>
  );
}