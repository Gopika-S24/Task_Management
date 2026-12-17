import './Sidebar.css';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    id: 'all',
    label: 'All Tasks',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <line x1="3" y1="6" x2="3.01" y2="6" />
        <line x1="3" y1="12" x2="3.01" y2="12" />
        <line x1="3" y1="18" x2="3.01" y2="18" />
      </svg>
    ),
  },
  {
    id: 'completed',
    label: 'Completed Tasks',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
];

function Sidebar({ activeView, onSelectView, stats, isOpen, onClose }) {
  function getItemCount(itemId) {
    if (itemId === 'all') return stats.total;
    if (itemId === 'completed') return stats.completed;
    return null;
  }

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}
        aria-label="Primary sidebar navigation"
      >
        <div className="sidebar-header-mobile">
          <span className="sidebar-title">Menu</span>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            &times;
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Workspace</span>
          <ul className="sidebar-list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              const count = getItemCount(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      onSelectView(item.id);
                      onClose();
                    }}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="sidebar-link-main">
                      <span className="sidebar-icon">{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {count !== null && (
                      <span className="sidebar-count">{count}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-progress-card">
            <div className="sidebar-progress-header">
              <span>Completion Rate</span>
              <strong>
                {stats.total > 0
                  ? `${Math.round((stats.completed / stats.total) * 100)}%`
                  : '0%'}
              </strong>
            </div>
            <div className="sidebar-progress-track" aria-hidden="true">
              <div
                className="sidebar-progress-fill"
                style={{
                  width:
                    stats.total > 0
                      ? `${Math.round((stats.completed / stats.total) * 100)}%`
                      : '0%',
                }}
              />
            </div>
            <p className="sidebar-progress-note">
              {stats.completed} of {stats.total} tasks completed
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
