import { useCallback, useEffect, useMemo, useState } from 'react';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import TaskForm from '../components/TaskForm';
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from '../services/api';

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const fetchedTasks = await getTasks();
      setTasks(fetchedTasks);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    getTasks()
      .then((fetchedTasks) => {
        if (!cancelled) {
          setTasks(fetchedTasks);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to load tasks.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    return tasks.reduce(
      (acc, task) => {
        acc.total += 1;
        if (task.status === 'Pending') acc.pending += 1;
        if (task.status === 'In Progress') acc.inProgress += 1;
        if (task.status === 'Completed') acc.completed += 1;
        return acc;
      },
      { total: 0, pending: 0, inProgress: 0, completed: 0 }
    );
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesStatus =
        statusFilter === 'All' || task.status === statusFilter;
      const matchesPriority =
        priorityFilter === 'All' || task.priority === priorityFilter;
      const matchesQuery =
        !query ||
        (task.title || '').toLowerCase().includes(query) ||
        (task.description || '').toLowerCase().includes(query);

      return matchesStatus && matchesPriority && matchesQuery;
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter]);

  function openCreateModal() {
    setEditingTask(null);
    setActionError('');
    setIsFormOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setActionError('');
    setIsFormOpen(true);
  }

  function closeModal() {
    if (submitting) return;
    setIsFormOpen(false);
    setEditingTask(null);
  }

  async function handleFormSubmit(payload) {
    setSubmitting(true);
    setActionError('');

    try {
      if (editingTask) {
        const updated = await updateTask(editingTask.task_id, payload);
        setTasks((prev) =>
          prev.map((item) =>
            item.task_id === editingTask.task_id
              ? { ...item, ...payload, ...(updated && updated.task_id ? updated : {}) }
              : item
          )
        );
      } else {
        const created = await createTask(payload);
        if (created && created.task_id) {
          setTasks((prev) => [created, ...prev]);
        } else {
          await loadTasks();
        }
      }
      setIsFormOpen(false);
      setEditingTask(null);
    } catch (err) {
      setActionError(err.message || 'Unable to save task.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickStatusChange(task, nextStatus) {
    if (task.status === nextStatus) return;

    setBusyTaskId(task.task_id);
    setActionError('');
    const payload = {
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: nextStatus,
    };

    try {
      const updated = await updateTask(task.task_id, payload);
      setTasks((prev) =>
        prev.map((item) =>
          item.task_id === task.task_id
            ? { ...item, ...payload, ...(updated && updated.task_id ? updated : {}) }
            : item
        )
      );
    } catch (err) {
      setActionError(err.message || 'Failed to update task status.');
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleDeleteTask(taskId) {
    setBusyTaskId(taskId);
    setActionError('');
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((item) => item.task_id !== taskId));
    } catch (err) {
      setActionError(err.message || 'Failed to delete task.');
    } finally {
      setBusyTaskId(null);
    }
  }

  function resetFilters() {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
  }

  return (
    <div className="dashboard-shell">
      <header className="dashboard-header">
        <div>
          <span className="brand-eyebrow">Task Management Workspace</span>
          <h1>TaskFlow</h1>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadTasks}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateModal}
          >
            + New Task
          </button>
        </div>
      </header>

      <section className="stats-grid" aria-label="Task summary">
        <div className="stat-card">
          <span className="stat-label">Total Tasks</span>
          <strong className="stat-value">{stats.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Pending</span>
          <strong className="stat-value stat-pending">{stats.pending}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">In Progress</span>
          <strong className="stat-value stat-progress">{stats.inProgress}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Completed</span>
          <strong className="stat-value stat-completed">{stats.completed}</strong>
        </div>
      </section>

      <TaskFilters
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        priorityFilter={priorityFilter}
        onSearchChange={setSearchQuery}
        onStatusChange={setStatusFilter}
        onPriorityChange={setPriorityFilter}
        onReset={resetFilters}
      />

      {actionError && (
        <div className="alert alert-error" role="alert">
          <span>{actionError}</span>
          <button
            type="button"
            className="btn-link"
            onClick={() => setActionError('')}
          >
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div className="state-panel" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>Loading tasks from TaskFlow API...</p>
        </div>
      ) : error ? (
        <div className="state-panel state-error" role="alert">
          <h2>Could not load tasks</h2>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={loadTasks}>
            Retry Connection
          </button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="state-panel">
          <h2>{tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}</h2>
          <p>
            {tasks.length === 0
              ? 'Create your first task to start tracking work in TaskFlow.'
              : 'Try adjusting your search query or filters.'}
          </p>
          {tasks.length === 0 ? (
            <button type="button" className="btn btn-primary" onClick={openCreateModal}>
              + Create First Task
            </button>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <section className="tasks-grid" aria-label="Task list">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.task_id}
              task={task}
              onEdit={openEditModal}
              onDelete={handleDeleteTask}
              onStatusChange={handleQuickStatusChange}
              isBusy={busyTaskId === task.task_id}
            />
          ))}
        </section>
      )}

      {isFormOpen && (
        <TaskForm
          key={editingTask ? editingTask.task_id : 'new'}
          initialTask={editingTask}
          onSubmit={handleFormSubmit}
          onCancel={closeModal}
          submitting={submitting}
        />
      )}
    </div>
  );
}

export default Dashboard;
