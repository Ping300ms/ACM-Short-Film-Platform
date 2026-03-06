type Page = 'films' | 'festivals';

interface Props {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
}

export function Sidebar({ currentPage, onNavigate, onLogout }: Props) {
  const navItems: { page: Page; label: string; icon: string }[] = [
    { page: 'films', label: 'Films', icon: '🎥' },
    { page: 'festivals', label: 'Festivals', icon: '🏆' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span>🎬</span>
        <span>ACM Admin</span>
      </div>

      <nav className="sidebar__nav">
        {navItems.map(({ page, label, icon }) => (
          <button
            key={page}
            className={`sidebar__link${currentPage === page ? ' sidebar__link--active' : ''}`}
            onClick={() => onNavigate(page)}
          >
            <span className="sidebar__icon">{icon}</span>
            {label}
          </button>
        ))}
      </nav>

      <button className="sidebar__logout" onClick={onLogout}>
        ⇠ Déconnexion
      </button>
    </aside>
  );
}
