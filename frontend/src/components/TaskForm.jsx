import { useState } from 'react';
import { TASK_PRIORITIES, TASK_STATUSES } from '../services/api';
import './TaskForm.css';

function buildInitialForm(initialTask) {
  if (!initialTask) {
    return {
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Pending',
    };
  }

  return {
    title: initialTask.title || '',
    description: initialTask.description || '',
    priority: initialTask.priority || 'Medium',
    status: initialTask.status || 'Pending',
  };
}

function TaskForm({
  initialTask,
  onSubmit,
  onCancel,
  submitting = false,
  serverError = '',
}) {
  const [formData, setFormData] = useState(() => buildInitialForm(initialTask));
  const [validationError, setValidationError] = useState('');

  const isEditing = Boolean(initialTask);
  const displayedError = validationError || serverError;

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) {
      setValidationError('');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedTitle = formData.title.trim();

    if (!trimmedTitle) {
      setValidationError('Task title is required.');
      return;
    }

    if (trimmedTitle.length > 100) {
      setValidationError('Task title must be 100 characters or fewer.');
      return;
    }

    if (!TASK_PRIORITIES.includes(formData.priority)) {
      setValidationError('Please select a valid priority.');
      return;
    }

    if (!TASK_STATUSES.includes(formData.status)) {
      setValidationError('Please select a valid status.');
      return;
    }

    onSubmit({
      title: trimmedTitle,
      description: formData.description.trim(),
      priority: formData.priority,
      status: formData.status,
    });
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="task-form-title">
              {isEditing ? 'Edit Task' : 'Add New Task'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update the task details or progress below.'
                : 'Fill in the details to add a task to TaskFlow.'}
            </p>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onCancel}
            disabled={submitting}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form className="task-form" onSubmit={handleSubmit} noValidate>
          {displayedError && (
            <div className="form-alert-error" role="alert">
              {displayedError}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="task-title">
              Title <span className="required">*</span>
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              maxLength={100}
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Design sprint planning board"
              disabled={submitting}
              required
              autoFocus
            />
            <span className="field-hint">
              {formData.title.length}/100 characters
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="task-description">Description</label>
            <textarea
              id="task-description"
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Add context, requirements, or notes..."
              disabled={submitting}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-priority">
                Priority <span className="required">*</span>
              </label>
              <select
                id="task-priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                disabled={submitting}
              >
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-status">
                Status <span className="required">*</span>
              </label>
              <select
                id="task-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={submitting}
              >
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? isEditing
                  ? 'Saving...'
                  : 'Adding...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskForm;
