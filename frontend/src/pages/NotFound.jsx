import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="auth-wrap">
      <div className="glass p-5 text-center">
        <h1 className="gradient-text" style={{ fontSize: '5rem', fontWeight: 800 }}>404</h1>
        <p className="text-muted">The page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-gradient">Back to Home</Link>
      </div>
    </div>
  );
}
