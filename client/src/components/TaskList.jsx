import TaskItem from './TaskItem';

/**
 * Displays loading state, empty state (or no-matches filter state), or the list of TaskItem cards.
 */
export default function TaskList({
  tasks,
  loading,
  hasActiveFilters,
  onResetFilters,
  onToggleComplete,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="card empty-state">
        <p className="muted-text">Loading your tasks...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    if (hasActiveFilters) {
      return (
        <div className="card empty-state">
          <h3>No matching tasks</h3>
          <p className="muted-text">
            Try switching your status, priority, or search filter.
          </p>
          <button
            type="button"
            className="btn btn-outline empty-action-btn"
            onClick={onResetFilters}
          >
            Reset Filters
          </button>
        </div>
      );
    }

    return (
      <div className="card empty-state">
        <h3>No tasks yet</h3>
        <p className="muted-text">
          Use the form to add your first task and start tracking your day!
        </p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
