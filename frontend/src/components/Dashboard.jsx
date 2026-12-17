import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addTask,
  deleteTask,
  getTasks,
  updateTask,
} from '../services/api';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import SummaryCard from './SummaryCard';
import TaskForm from './TaskForm';
import TaskList from './TaskList';
import './Dashboard.css';

function extractTaskList(response) {
  if (Array.isArray(response)) return response;
  return Array.isArray(response?.tasks) ? response.tasks : [];
}

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getTasks();
      setTasks(extractTaskList(response));
    } catch (err) {
      setError(err.message || 'Failed to load tasks from TaskFlow backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    getTasks()
      .then((response) => {
        if (!cancelled) {
          setTasks(extractTaskList(response));
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.message || 'Failed to load tasks from TaskFlow backend.'
          );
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
  }, [tasks, statusFilter, priorityFilter, searchQuery]);

  function handleSelectView(viewId) {
    setActiveView(viewId);
    if (viewId === 'completed') {
      setStatusFilter('Completed');
    } else if (viewId === 'all') {
      setStatusFilter('All');
    } else if (viewId === 'dashboard' && statusFilter === 'Completed') {
      setStatusFilter('All');
    }
  }

  function handleStatusFilterChange(nextStatus) {
    setStatusFilter(nextStatus);
    if (nextStatus === 'Completed' && activeView === 'all') {
      setActiveView('completed');
    } else if (nextStatus !== 'Completed' && activeView === 'completed') {
      setActiveView('all');
    }
  }

  function openAddModal() {
    setEditingTask(null);
    setFormError('');
    setActionError('');
    setIsFormOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setFormError('');
    setActionError('');
    setIsFormOpen(true);
  }

  function closeFormModal() {
    if (submitting) return;
    setIsFormOpen(false);
    setEditingTask(null);
    setFormError('');
  }

  async function handleFormSubmit(payload) {
    setSubmitting(true);
    setFormError('');
    setActionError('');

    try {
      if (editingTask) {
        const response = await updateTask(editingTask.task_id, payload);
        const updatedTask = response?.task;
        setTasks((prev) =>
          prev.map((item) =>
            item.task_id === editingTask.task_id
              ? {
                  ...item,
                  ...payload,
                  ...(updatedTask && updatedTask.task_id ? updatedTask : {}),
                }
              : item
          )
        );
      } else {
        const response = await addTask(payload);
        const createdTask = response?.task;
        if (createdTask && createdTask.task_id) {
          setTasks((prev) => [createdTask, ...prev]);
        } else {
          await loadTasks();
        }
      }
      setIsFormOpen(false);
      setEditingTask(null);
    } catch (err) {
      setFormError(err.message || 'Unable to save task. Please try again.');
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
      description: task.description ?? '',
      priority: task.priority,
      status: nextStatus,
    };

    try {
      const response = await updateTask(task.task_id, payload);
      const updatedTask = response?.task;
      setTasks((prev) =>
        prev.map((item) =>
          item.task_id === task.task_id
            ? {
                ...item,
                ...payload,
                ...(updatedTask && updatedTask.task_id ? updatedTask : {}),
              }
            : item
        )
      );
    } catch (err) {
      setActionError(err.message || 'Failed to update task status.');
    } finally {
      setBusyTaskId(null);
    }
  }

  function handleRequestDelete(task) {
    setActionError('');
    setTaskToDelete(task);
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) return;

    const targetId = taskToDelete.task_id;
    setDeleting(true);
    setBusyTaskId(targetId);
    setActionError('');

    try {
      await deleteTask(targetId);
      setTasks((prev) => prev.filter((item) => item.task_id !== targetId));
      setTaskToDelete(null);
    } catch (err) {
      setActionError(err.message || 'Failed to delete task.');
      setTaskToDelete(null);
    } finally {
      setDeleting(false);
      setBusyTaskId(null);
    }
  }

  function handleCancelDelete() {
    if (deleting) return;
    setTaskToDelete(null);
  }

  function resetFilters() {
    setSearchQuery('');
    setStatusFilter(activeView === 'completed' ? 'Completed' : 'All');
    setPriorityFilter('All');
  }

  return (
    <div className="dashboard-layout">
      <Navbar
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        onAddTask={openAddModal}
        totalTasks={stats.total}
      />

      <div className="dashboard-body">
        <Sidebar
          activeView={activeView}
          onSelectView={handleSelectView}
          stats={stats}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="dashboard-main">
          {activeView === 'dashboard' ? (
            <section className="welcome-banner" aria-label="Welcome section">
              <div className="welcome-content">
                <span className="welcome-eyebrow">TaskFlow Overview</span>
                <h1>Welcome back, Alex</h1>
                <p>
                  Stay organized and track progress across your active projects.
                  You currently have{' '}
                  <strong>{stats.pending + stats.inProgress}</strong> active{' '}
                  {stats.pending + stats.inProgress === 1 ? 'task' : 'tasks'} and{' '}
                  <strong>{stats.completed}</strong> completed.
                </p>
              </div>
              <div className="welcome-actions">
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
                  onClick={openAddModal}
                >
                  <span aria-hidden="true">+</span> Add Task
                </button>
              </div>
            </section>
          ) : (
            <section className="view-header">
              <div>
                <span className="view-eyebrow">Workspace View</span>
                <h1>
                  {activeView === 'completed'
                    ? 'Completed Tasks'
                    : 'All Tasks'}
                </h1>
              </div>
              <div className="view-header-actions">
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
                  onClick={openAddModal}
                >
                  <span aria-hidden="true">+</span> Add Task
                </button>
              </div>
            </section>
          )}

          {activeView === 'dashboard' && (
            <section className="summary-grid" aria-label="Task summary cards">
              <SummaryCard
                label="Total Tasks"
                count={stats.total}
                subtitle="All workspace tasks"
                variant="total"
                isActive={statusFilter === 'All'}
                onClick={() => handleStatusFilterChange('All')}
                icon={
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
                    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                    <rect x="9" y="3" width="6" height="4" rx="1" />
                  </svg>
                }
              />
              <SummaryCard
                label="Pending"
                count={stats.pending}
                subtitle="Waiting to start"
                variant="pending"
                isActive={statusFilter === 'Pending'}
                onClick={() => handleStatusFilterChange('Pending')}
                icon={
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
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                }
              />
              <SummaryCard
                label="In Progress"
                count={stats.inProgress}
                subtitle="Currently underway"
                variant="progress"
                isActive={statusFilter === 'In Progress'}
                onClick={() => handleStatusFilterChange('In Progress')}
                icon={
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
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                }
              />
              <SummaryCard
                label="Completed"
                count={stats.completed}
                subtitle="Finished tasks"
                variant="completed"
                isActive={statusFilter === 'Completed'}
                onClick={() => handleStatusFilterChange('Completed')}
                icon={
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
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                }
              />
            </section>
          )}

          {actionError && (
            <div className="dashboard-alert-error" role="alert">
              <span>{actionError}</span>
              <button
                type="button"
                className="btn-dismiss"
                onClick={() => setActionError('')}
              >
                Dismiss
              </button>
            </div>
          )}

          {loading ? (
            <div className="state-panel" role="status" aria-live="polite">
              <div className="spinner" aria-hidden="true" />
              <p>Loading tasks from TaskFlow backend...</p>
            </div>
          ) : error ? (
            <div className="state-panel state-panel-error" role="alert">
              <h2>Could not load tasks</h2>
              <p>{error}</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={loadTasks}
              >
                Retry Connection
              </button>
            </div>
          ) : (
            <TaskList
              tasks={filteredTasks}
              totalTaskCount={tasks.length}
              statusFilter={statusFilter}
              priorityFilter={priorityFilter}
              searchQuery={searchQuery}
              onStatusFilterChange={handleStatusFilterChange}
              onPriorityFilterChange={setPriorityFilter}
              onSearchChange={setSearchQuery}
              onResetFilters={resetFilters}
              onEditTask={openEditModal}
              onDeleteTask={handleRequestDelete}
              onStatusChange={handleQuickStatusChange}
              onAddTask={openAddModal}
              busyTaskId={busyTaskId}
            />
          )}
        </main>
      </div>

      {isFormOpen && (
        <TaskForm
          key={editingTask ? editingTask.task_id : 'new'}
          initialTask={editingTask}
          onSubmit={handleFormSubmit}
          onCancel={closeFormModal}
          submitting={submitting}
          serverError={formError}
        />
      )}

      {taskToDelete && (
        <div
          className="confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div className="confirm-modal">
            <h2 id="delete-confirm-title">Delete Task</h2>
            <p>
              Are you sure you want to delete{' '}
              <strong>&ldquo;{taskToDelete.title}&rdquo;</strong>? This action
              cannot be undone.
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancelDelete}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger-solid"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Task'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
