import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../auth/useAuth';
import ErrorMessage from '../components/ErrorMessage';
import GoogleAuthButton from '../components/GoogleAuthButton';
import OTPLogin from '../components/OTPLogin';
import '../styles/AuthPages.css';
// Add these constants at the top of LoginPage.jsx

const loginContainerStyle = {
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px',
  fontFamily: 'Inter, sans-serif',
};

const formCardStyle = {
  background: 'rgba(26, 26, 46, 0.92)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255, 255, 255, 0.15)',
  borderRadius: '20px',
  padding: '48px',
  width: '100%',
  maxWidth: '420px',
  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
  animation: 'slideIn 0.5s ease',
};

const formTitleStyle = {
  color: '#fff',
  fontSize: '28px',
  fontWeight: '700',
  marginBottom: '12px',
  textAlign: 'center',
};

const formSubtitleStyle = {
  color: '#cbd5e0',
  fontSize: '14px',
  marginBottom: '32px',
  textAlign: 'center',
};

const formGroupStyle = {
  marginBottom: '16px',
};

const labelStyle = {
  color: '#cbd5e0',
  fontSize: '13px',
  fontWeight: '500',
  marginBottom: '8px',
  display: 'block',
};

const inputStyle = {
  width: '100%',
  background: 'rgba(255, 255, 255, 0.08)',
  border: '1px solid rgba(255, 255, 255, 0.15)',
  borderRadius: '12px',
  padding: '12px 16px',
  color: '#fff',
  fontSize: '14px',
  boxSizing: 'border-box',
  transition: 'all 0.3s ease',
  fontFamily: 'inherit',
};

const buttonStyle = {
  width: '100%',
  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
  border: 'none',
  borderRadius: '12px',
  padding: '12px 24px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  boxShadow: '0 10px 25px rgba(59, 130, 246, 0.3)',
  marginTop: '16px',
};

// Use these styles in your JSX:
// <div style={loginContainerStyle}>
//   <div style={formCardStyle}>
//     <h1 style={formTitleStyle}>Sign In</h1>
//     ...

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [authMethod, setAuthMethod] = useState('email'); // 'email', 'google', 'otp'
  const [userType, setUserType] = useState('regular');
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

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validate inputs
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError('Email and password cannot be empty');
      return;
    }

    setLoading(true);
    
    try {
      const result = await login(email, password);
      
      if (!result.success) {
        const errorMsg = result.error || 'Login failed. Please try again.';
        // Add helpful suggestion if it's an invalid credentials error
        if (errorMsg.includes('Invalid email or password') || errorMsg.includes('incorrect')) {
          setError(`${errorMsg} Don't have an account? Sign up first!`);
        } else {
          setError(errorMsg);
        }
      } else {
        // Redirect admin to /admin, regular users to /dashboard
        const user = result.user || JSON.parse(localStorage.getItem('user') || '{}');
        if (user.isAdmin) {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.isAdmin) {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  const handleOTPSuccess = () => {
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
            <h1 className="auth-page-title">Welcome Back</h1>
            <p className="auth-page-subtitle">Sign in to your SkillDuels account</p>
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
                <span>Continue with</span>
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

              <form onSubmit={handleEmailLogin} className="auth-form">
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
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <button type="submit" className="form-btn" disabled={loading}>
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            </>
          )}

          <div className="auth-page-footer">
            <p style={{ marginBottom: '0.5rem' }}>
              Don't have an account?{' '}
              <Link to="/signup" className="auth-link">
                Sign Up
              </Link>
            </p>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>
              💡 Make sure you've created an account first. If you just signed up, try logging in with the same credentials.
            </p>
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

export default LoginPage;
