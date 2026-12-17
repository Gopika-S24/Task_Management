import { TASK_STATUSES } from '../services/api';
import './TaskCard.css';

function getBadgeClass(prefix, value) {
  return `${prefix}-${String(value || '')
    .toLowerCase()
    .replace(/\s+/g, '-')}`;
}

function formatCreatedAt(timestamp) {
  if (!timestamp) return 'Just now';
  const normalized = String(timestamp).includes('T')
    ? String(timestamp)
    : String(timestamp).replace(' ', 'T');
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return timestamp;
  }
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function TaskCard({ task, onEdit, onDelete, onStatusChange, isBusy = false }) {
  return (
    <article className={`task-card ${isBusy ? 'task-card-busy' : ''}`}>
      <div className="task-card-top">
        <div className="task-badges">
          <span className={`badge ${getBadgeClass('priority', task.priority)}`}>
            {task.priority} Priority
          </span>
          <span className={`badge ${getBadgeClass('status', task.status)}`}>
            {task.status}
          </span>
        </div>
        <span className="task-id">#{task.task_id}</span>
      </div>

      <div className="task-card-body">
        <h3 className="task-title">{task.title}</h3>
        <p className="task-description">
          {task.description ? task.description : 'No description provided.'}
        </p>
      </div>

      <div className="task-meta">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <span>Created {formatCreatedAt(task.created_at)}</span>
      </div>

      <div className="task-card-actions">
        <label className="status-select-label">
          <span className="sr-only">Update task status</span>
          <select
            className="status-select"
            value={task.status}
            onChange={(event) => onStatusChange(task, event.target.value)}
            disabled={isBusy}
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        <div className="action-buttons">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onEdit(task)}
            disabled={isBusy}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onDelete(task)}
            disabled={isBusy}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
