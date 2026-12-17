import { TASK_PRIORITIES } from '../services/api';
import TaskCard from './TaskCard';
import './TaskList.css';

const FILTER_TABS = [
  { id: 'All', label: 'All Tasks' },
  { id: 'Pending', label: 'Pending' },
  { id: 'In Progress', label: 'In Progress' },
  { id: 'Completed', label: 'Completed' },
];

function TaskList({
  tasks,
  totalTaskCount,
  statusFilter,
  priorityFilter,
  searchQuery,
  onStatusFilterChange,
  onPriorityFilterChange,
  onSearchChange,
  onResetFilters,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onAddTask,
  busyTaskId = null,
}) {
  const hasFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All';

  return (
    <section className="task-list-section" aria-label="Task list">
      <div className="task-list-header">
        <div>
          <h2 className="task-list-title">Tasks</h2>
          <p className="task-list-subtitle">
            Showing {tasks.length} of {totalTaskCount}{' '}
            {totalTaskCount === 1 ? 'task' : 'tasks'}
          </p>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
          {FILTER_TABS.map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`filter-tab ${isActive ? 'filter-tab-active' : ''}`}
                onClick={() => onStatusFilterChange(tab.id)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="task-list-controls">
        <div className="control-search">
          <label htmlFor="task-search" className="sr-only">
            Search tasks
          </label>
          <input
            id="task-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search tasks by title or description..."
          />
        </div>

        <div className="control-priority">
          <label htmlFor="priority-filter" className="sr-only">
            Filter by priority
          </label>
          <select
            id="priority-filter"
            value={priorityFilter}
            onChange={(event) => onPriorityFilterChange(event.target.value)}
          >
            <option value="All">All Priorities</option>
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority} Priority
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onResetFilters}
          >
            Clear Filters
          </button>
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="empty-state">
          <h3>
            {totalTaskCount === 0 ? 'No tasks yet' : 'No matching tasks found'}
          </h3>
          <p>
            {totalTaskCount === 0
              ? 'Get started by creating your first task in TaskFlow.'
              : 'Try switching status tabs or clearing your search and priority filters.'}
          </p>
          {totalTaskCount === 0 ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onAddTask}
            >
              + Add Your First Task
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onResetFilters}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="tasks-grid">
          {tasks.map((task) => (
            <TaskCard
              key={task.task_id}
              task={task}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onStatusChange={onStatusChange}
              isBusy={busyTaskId === task.task_id}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default TaskList;
