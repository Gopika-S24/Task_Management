import { useMemo, useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import SummaryCard from './SummaryCard';
import TaskForm from './TaskForm';
import TaskList from './TaskList';
import './Dashboard.css';

const INITIAL_MOCK_TASKS = [
  {
    task_id: 1,
    title: 'Design SaaS Dashboard Layout',
    description:
      'Create the responsive TaskFlow workspace with top navigation, sidebar, summary cards, and clean white and charcoal-green theme.',
    priority: 'High',
    status: 'Completed',
    created_at: '2026-12-12 09:30:00',
  },
  {
    task_id: 2,
    title: 'Build Task CRUD Modal & Validation',
    description:
      'Implement add and edit modal form with title validation, priority selection, and status updates.',
    priority: 'High',
    status: 'In Progress',
    created_at: '2026-12-14 14:15:00',
  },
  {
    task_id: 3,
    title: 'Prepare Flask REST API Service',
    description:
      'Configure src/services/api.js with getTasks, addTask, updateTask, and deleteTask matching the shared contract.',
    priority: 'Medium',
    status: 'In Progress',
    created_at: '2026-12-15 11:00:00',
  },
  {
    task_id: 4,
    title: 'Set Up End-to-End Integration Tests',
    description:
      'Verify task creation, status filtering, and deletion confirmation flows across desktop and mobile viewports.',
    priority: 'Medium',
    status: 'Pending',
    created_at: '2026-12-16 16:45:00',
  },
  {
    task_id: 5,
    title: 'Review Accessibility & Contrast',
    description:
      'Ensure keyboard focus states, ARIA attributes, and badge contrast meet accessibility standards.',
    priority: 'Low',
    status: 'Pending',
    created_at: '2026-12-17 10:20:00',
  },
];

function formatCurrentTimestamp() {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function Dashboard() {
  const [tasks, setTasks] = useState(INITIAL_MOCK_TASKS);
  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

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
    setIsFormOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setIsFormOpen(true);
  }

  function closeFormModal() {
    setIsFormOpen(false);
    setEditingTask(null);
  }

  function handleFormSubmit(payload) {
    if (editingTask) {
      setTasks((prev) =>
        prev.map((item) =>
          item.task_id === editingTask.task_id
            ? {
                ...item,
                title: payload.title,
                description: payload.description,
                priority: payload.priority,
                status: payload.status,
              }
            : item
        )
      );
    } else {
      setTasks((prev) => {
        const nextId =
          prev.reduce((maxId, item) => Math.max(maxId, item.task_id), 0) + 1;
        const newTask = {
          task_id: nextId,
          title: payload.title,
          description: payload.description,
          priority: payload.priority,
          status: payload.status,
          created_at: formatCurrentTimestamp(),
        };
        return [newTask, ...prev];
      });
    }
    closeFormModal();
  }

  function handleQuickStatusChange(task, nextStatus) {
    if (task.status === nextStatus) return;
    setTasks((prev) =>
      prev.map((item) =>
        item.task_id === task.task_id ? { ...item, status: nextStatus } : item
      )
    );
  }

  function handleRequestDelete(task) {
    setTaskToDelete(task);
  }

  function handleConfirmDelete() {
    if (!taskToDelete) return;
    setTasks((prev) =>
      prev.filter((item) => item.task_id !== taskToDelete.task_id)
    );
    setTaskToDelete(null);
  }

  function handleCancelDelete() {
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
              <button
                type="button"
                className="btn btn-primary"
                onClick={openAddModal}
              >
                <span aria-hidden="true">+</span> Add Task
              </button>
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
          />
        </main>
      </div>

      {isFormOpen && (
        <TaskForm
          key={editingTask ? editingTask.task_id : 'new'}
          initialTask={editingTask}
          onSubmit={handleFormSubmit}
          onCancel={closeFormModal}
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
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger-solid"
                onClick={handleConfirmDelete}
              >
                Delete Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
