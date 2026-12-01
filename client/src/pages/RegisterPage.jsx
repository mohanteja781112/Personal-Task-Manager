import { Link } from 'react-router-dom';

export default function RegisterPage() {
  return (
    <section className="page-center">
      <div className="card">
        <h1>Create your account</h1>
        <p className="muted-text">
          Registration form will be built and connected to <code>POST /api/auth/register</code> in Step 8.
        </p>
        <p className="card-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </section>
  );
}
