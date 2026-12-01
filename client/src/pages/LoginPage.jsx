import { Link } from 'react-router-dom';

export default function LoginPage() {
  return (
    <section className="page-center">
      <div className="card">
        <h1>Welcome back</h1>
        <p className="muted-text">
          Login form will be built and connected to <code>POST /api/auth/login</code> in Step 8.
        </p>
        <p className="card-footer">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </section>
  );
}
