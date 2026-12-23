import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../auth/useAuth';
import ErrorMessage from '../components/ErrorMessage';
import GoogleAuthButton from '../components/GoogleAuthButton';
import '../styles/AuthPages.css';

const SignupPage = () => {
  const navigate = useNavigate();
  const { signup, isAuthenticated } = useAuth();
  const [authMethod, setAuthMethod] = useState('email');
  const [userType, setUserType] = useState('regular');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.isAdmin) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [isAuthenticated, navigate]);

  const handleEmailSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const result = await signup(username, email, password, userType === 'admin');
    
    if (!result.success) {
      setError(result.error);
    } else {
      // Redirect admin to /admin, regular users to /dashboard
      const user = result.user || JSON.parse(localStorage.getItem('user') || '{}');
      if (user.isAdmin) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
    
    setLoading(false);
  };

  const handleGoogleSuccess = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.isAdmin) {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-page-background"></div>
      <div className="auth-page-content">
        <div className="auth-page-card">
          <div className="auth-page-header">
            <h1 className="auth-page-title">Join SkillDuels</h1>
            <p className="auth-page-subtitle">Create your account and start competing</p>
          </div>

          {/* Auth Method Selector */}
          <div className="auth-method-selector">
            <button
              type="button"
              className={`auth-method-btn ${authMethod === 'email' ? 'active' : ''}`}
              onClick={() => setAuthMethod('email')}
            >
              Email
            </button>
            <button
              type="button"
              className={`auth-method-btn ${authMethod === 'google' ? 'active' : ''}`}
              onClick={() => setAuthMethod('google')}
            >
              Google
            </button>
          </div>

          {authMethod === 'google' ? (
            <>
              <div className="auth-divider">
                <span>Sign up with</span>
              </div>
              <GoogleAuthButton onSuccess={handleGoogleSuccess} disabled={loading} userType={userType} />
              <div className="auth-divider">
                <span>Or</span>
              </div>
              <button
                type="button"
                className="btn-link"
                onClick={() => setAuthMethod('email')}
              >
                Use email/password instead
              </button>
            </>
          ) : (
            <>
              <div className="user-type-selector">
                <button
                  type="button"
                  className={`type-btn ${userType === 'regular' ? 'active' : ''}`}
                  onClick={() => setUserType('regular')}
                >
                  Regular User
                </button>
                <button
                  type="button"
                  className={`type-btn ${userType === 'admin' ? 'active' : ''}`}
                  onClick={() => setUserType('admin')}
                >
                  Admin
                </button>
              </div>

              <ErrorMessage message={error} />

              <form onSubmit={handleEmailSignup} className="auth-form">
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    placeholder="your_username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    disabled={loading}
                  />
                </div>
                <button type="submit" className="form-btn" disabled={loading}>
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>
            </>
          )}

          <div className="auth-page-footer">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign In
            </Link>
          </div>

          <div className="auth-page-back-link">
            <Link to="/" className="auth-link">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
