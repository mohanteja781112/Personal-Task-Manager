const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

/**
 * Filter bar for status (all / pending / completed), priority (all / high / medium / low),
 * and quick keyword search.
 */
export default function TaskFilters({
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  searchQuery,
  onSearchChange,
  hasActiveFilters,
  onResetFilters,
  visibleCount,
  totalCount,
}) {
  return (
    <div className="card filters-bar">
      <div className="filters-top">
        <div className="filter-pills" role="group" aria-label="Filter by status">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`filter-pill ${
                statusFilter === option.value ? 'active' : ''
              }`}
              onClick={() => onStatusChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="filter-controls">
          <select
            aria-label="Filter by priority"
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value)}
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <input
            type="search"
            aria-label="Search tasks"
            className="filter-search"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="filters-footer">
        <span className="muted-text filter-summary">
          Showing <strong>{visibleCount}</strong> of <strong>{totalCount}</strong>{' '}
          {totalCount === 1 ? 'task' : 'tasks'}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn-link"
            onClick={onResetFilters}
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
