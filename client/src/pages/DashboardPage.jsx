import { useEffect, useState } from 'react';
import { apiRequest } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import TaskForm from '../components/TaskForm';
import TaskFilters from '../components/TaskFilters';
import TaskList from '../components/TaskList';

export default function DashboardPage() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState('');

  // Filter states (Step 10)
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch all tasks belonging to the logged-in user when Dashboard mounts
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await apiRequest('/tasks');
        setTasks(data.tasks || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // Create a new task OR save edits to an existing task
  const handleSaveTask = async (taskPayload) => {
    setError('');
    setSubmitting(true);

    try {
      if (editingTask) {
        const data = await apiRequest(`/tasks/${editingTask._id}`, {
          method: 'PUT',
          body: JSON.stringify(taskPayload),
        });

        setTasks((prev) =>
          prev.map((task) => (task._id === data.task._id ? data.task : task))
        );
        setEditingTask(null);
      } else {
        const data = await apiRequest('/tasks', {
          method: 'POST',
          body: JSON.stringify(taskPayload),
        });

        setTasks((prev) => [data.task, ...prev]);
      }
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle task status between "pending" and "completed"
  const handleToggleComplete = async (task) => {
    setError('');
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';

    try {
      const data = await apiRequest(`/tasks/${task._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });

      setTasks((prev) =>
        prev.map((item) => (item._id === data.task._id ? data.task : item))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete a task from MongoDB and remove it from React state
  const handleDeleteTask = async (taskId) => {
    setError('');

    try {
      await apiRequest(`/tasks/${taskId}`, {
        method: 'DELETE',
      });

      setTasks((prev) => prev.filter((task) => task._id !== taskId));

      if (editingTask && editingTask._id === taskId) {
        setEditingTask(null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResetFilters = () => {
    setStatusFilter('all');
    setPriorityFilter('all');
    setSearchQuery('');
  };

  // Derived summary statistics (always reflect all tasks)
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const pendingCount = totalCount - completedCount;

  // Derived filtered list (no redundant state needed!)
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority =
      priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesSearch =
      !normalizedSearch ||
      task.title.toLowerCase().includes(normalizedSearch) ||
      (task.description || '').toLowerCase().includes(normalizedSearch);

    return matchesStatus && matchesPriority && matchesSearch;
  });

  const hasActiveFilters =
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    normalizedSearch.length > 0;

  return (
    <section className="container">
      <div className="dashboard-header">
        <div>
          <h1>{user?.name}&apos;s Tasks</h1>
          <p className="muted-text">
            Stay on top of your daily priorities.
          </p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Total</span>
            <strong className="stat-value">{totalCount}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Pending</span>
            <strong className="stat-value stat-pending">{pendingCount}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <strong className="stat-value stat-completed">{completedCount}</strong>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="dashboard-grid">
        <aside>
          <TaskForm
            onSubmit={handleSaveTask}
            editingTask={editingTask}
            onCancelEdit={() => setEditingTask(null)}
            submitting={submitting}
          />
        </aside>

        <div className="tasks-column">
          <TaskFilters
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityChange={setPriorityFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            visibleCount={filteredTasks.length}
            totalCount={totalCount}
          />

          <TaskList
            tasks={filteredTasks}
            loading={loading}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            onToggleComplete={handleToggleComplete}
            onEdit={(task) => setEditingTask(task)}
            onDelete={handleDeleteTask}
          />
        </div>
      </div>
    </section>
  );
}
