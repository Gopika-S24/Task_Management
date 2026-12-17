import { TASK_PRIORITIES, TASK_STATUSES } from '../services/api';

function TaskFilters({
  searchQuery,
  statusFilter,
  priorityFilter,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onReset,
}) {
  const hasFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All';

  return (
    <section className="filters-bar" aria-label="Task filters">
      <div className="filter-control filter-search">
        <label htmlFor="search-tasks" className="sr-only">
          Search tasks
        </label>
        <input
          id="search-tasks"
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search tasks by title or description..."
        />
      </div>

      <div className="filter-control">
        <label htmlFor="filter-status" className="sr-only">
          Filter by status
        </label>
        <select
          id="filter-status"
          value={statusFilter}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          <option value="All">All Statuses</option>
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-control">
        <label htmlFor="filter-priority" className="sr-only">
          Filter by priority
        </label>
        <select
          id="filter-priority"
          value={priorityFilter}
          onChange={(event) => onPriorityChange(event.target.value)}
        >
          <option value="All">All Priorities</option>
          {TASK_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
      </div>

      {hasFilters && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onReset}>
          Clear Filters
        </button>
      )}
    </section>
  );
}

export default TaskFilters;
