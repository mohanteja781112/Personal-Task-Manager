import TaskItem from './TaskItem';

/**
 * Displays loading state, empty state, or the list of TaskItem cards.
 */
export default function TaskList({
  tasks,
  loading,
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
