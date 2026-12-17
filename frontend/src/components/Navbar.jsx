import './Navbar.css';

function Navbar({ onToggleSidebar, onAddTask, totalTasks }) {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation sidebar"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="navbar-brand">
          <div className="brand-logo" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">TaskFlow</span>
            <span className="brand-tag">Workspace</span>
          </div>
        </div>
      </div>

      <div className="navbar-right">
        <span className="navbar-pill" title="Active tasks in workspace">
          <span className="navbar-pill-dot" aria-hidden="true" />
          {totalTasks} {totalTasks === 1 ? 'Task' : 'Tasks'}
        </span>

        <button
          type="button"
          className="btn btn-primary navbar-add-btn"
          onClick={onAddTask}
        >
          <span aria-hidden="true">+</span> Add Task
        </button>

        <button
          type="button"
          className="profile-button"
          aria-label="User profile"
          title="Workspace Profile"
        >
          <span className="profile-avatar" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
          <span className="profile-name">Alex Rivera</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
