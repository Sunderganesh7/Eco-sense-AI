import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { resolveMainPortalUrl } from '../../utils/portal';

export const LoginPage = () => {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const mainPortalUrl = resolveMainPortalUrl();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await login({
        email,
        password,
        remember_me: false,
      });

      if (res.success) {
        navigate('/dashboard');
      } else {
        setError(res.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to Authentication Engine.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setIsDemoLoading(true);
    try {
      const res = await demoLogin();
      if (res.success) {
        navigate('/dashboard');
      } else {
        setError(res.message || 'Demo login failed.');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to Authentication Engine.');
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Top-Left Navigation Button */}
      <a
        href={mainPortalUrl}
        onClick={(e) => {
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
            e.preventDefault();
            window.location.href = mainPortalUrl;
          }
        }}
        className="auth-back-btn"
        id="auth-back-btn"
        title="Back to Eco Sense AI"
      >
        <span className="auth-back-arrow">←</span>
        <span>Back to Eco Sense AI</span>
      </a>

      <div className="auth-card">
        <div className="auth-logo">🌲</div>

        <h2 className="auth-title">Sign In to GreenPath</h2>
        <p className="auth-subtitle">Environmental AI Analytics Platform</p>

        {error && (
          <div className="auth-alert error">⚠️ {error}</div>
        )}

        <form onSubmit={handleSubmit} id="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-input"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@university.edu"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              className="form-input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="auth-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>

          <button
            type="button"
            className="demo-login-btn"
            id="demo-login-btn"
            disabled={isDemoLoading || isSubmitting}
            onClick={handleDemoLogin}
          >
            <svg className="demo-icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            <span>{isDemoLoading ? 'Signing in to Demo...' : 'Try Demo Login'}</span>
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
};
