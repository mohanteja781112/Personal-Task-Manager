/**
 * Renders a single task card with complete toggle, priority badge, edit, and delete actions.
 */
export default function TaskItem({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}) {
  const isCompleted = task.status === 'completed';

  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <article className={`task-item ${isCompleted ? 'task-completed' : ''}`}>
      <div className="task-item-main">
        <label className="task-checkbox-wrap" aria-label={`Mark "${task.title}" as ${isCompleted ? 'pending' : 'completed'}`}>
          <input
            type="checkbox"
            checked={isCompleted}
            onChange={() => onToggleComplete(task)}
          />
        </label>

        <div className="task-body">
          <div className="task-top-row">
            <h3 className="task-title">{task.title}</h3>
            <div className="task-badges">
              <span className={`badge badge-priority-${task.priority}`}>
                {task.priority}
              </span>
              <span className={`badge badge-status-${task.status}`}>
                {task.status}
              </span>
            </div>
          </div>

          {task.description && (
            <p className="task-description">{task.description}</p>
          )}

          {formattedDueDate && (
            <p className="task-meta">Due: {formattedDueDate}</p>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn btn-sm btn-outline"
          onClick={() => onEdit(task)}
        >
          Edit
        </button>
        <button
          type="button"
          className="btn btn-sm btn-danger"
          onClick={() => onDelete(task._id)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
