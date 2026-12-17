import { TASK_STATUSES } from '../services/api';

function getBadgeClass(prefix, value) {
  return `${prefix}-${String(value || '').toLowerCase().replace(/\s+/g, '-')}`;
}

function formatCreatedAt(timestamp) {
  if (!timestamp) return 'Just now';
  const parsed = new Date(timestamp.replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) {
    return timestamp;
  }
  return parsed.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function TaskCard({ task, onEdit, onDelete, onStatusChange, isBusy }) {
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

      <h3 className="task-title">{task.title}</h3>
      <p className="task-description">
        {task.description ? task.description : 'No description provided.'}
      </p>

      <div className="task-meta">
        <span>Created: {formatCreatedAt(task.created_at)}</span>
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
            onClick={() => onDelete(task.task_id)}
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
