import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <section className="container">
      <div className="card">
        <h1>{user?.name}&apos;s Task Dashboard</h1>
        <p className="muted-text">
          Your protected task list, create/edit/delete actions, and filters will be built in Steps 9 and 10.
        </p>
      </div>
    </section>
  );
}
