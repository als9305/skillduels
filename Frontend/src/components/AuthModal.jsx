import React, { useState, useEffect } from 'react';
import useAuth from '../auth/useAuth';
import ErrorMessage from './ErrorMessage';
import GoogleAuthButton from './GoogleAuthButton';
import OTPLogin from './OTPLogin';

const AuthModal = ({ isOpen, onClose, mode: initialMode = 'login' }) => {
  const [mode, setMode] = useState(initialMode);
  const [authMethod, setAuthMethod] = useState('email'); // 'email', 'google', 'otp'
  const [userType, setUserType] = useState('regular'); // 'regular' or 'admin'
  const [error, setError] = useState('');
  const { login, signup, loading } = useAuth();
const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0, 0, 0, 0.4)',
  backdropFilter: 'blur(8px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: '24px',
  animation: 'fadeIn 0.3s ease',
};

const modalContentStyle = {
  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 249, 250, 0.9))',
  backdropFilter: 'blur(20px)',
  border: '2px solid rgba(59, 130, 246, 0.1)',
  borderRadius: '24px',
  padding: '48px',
  width: '100%',
  maxWidth: '480px',
  boxShadow: '0 25px 50px rgba(59, 130, 246, 0.15)',
  maxHeight: '90vh',
  overflowY: 'auto',
  animation: 'scaleIn 0.3s ease',
};

const tabButtonStyle = (isActive) => ({
  flex: 1,
  background: isActive
    ? 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)'
    : 'rgba(59, 130, 246, 0.05)',
  border: isActive
    ? '1px solid rgba(59, 130, 246, 0.3)'
    : '1px solid rgba(59, 130, 246, 0.2)',
  borderRadius: '12px',
  padding: '12px',
  color: isActive ? '#fff' : '#475569',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: '600',
  transition: 'all 0.3s ease',
});

const closeButtonStyle = {
  position: 'absolute',
  top: '20px',
  right: '20px',
  background: 'rgba(59, 130, 246, 0.1)',
  border: '2px solid rgba(59, 130, 246, 0.2)',
  borderRadius: '8px',
  width: '40px',
  height: '40px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#1e293b',
  cursor: 'pointer',
  fontSize: '20px',
  transition: 'all 0.3s ease',
};

  // Update mode when prop changes
  useEffect(() => {
    if (initialMode) {
      setMode(initialMode);
    }
  }, [initialMode]);

  // Reset when modal closes
  useEffect(() => {
    if (!isOpen) {
      setUserType('regular');
      setAuthMethod('email');
      setError('');
    }
  }, [isOpen]);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup form state
  const [signupUsername, setSignupUsername] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(loginEmail, loginPassword);
    if (!result.success) {
      setError(result.error);
    } else {
      onClose();
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    const result = await signup(signupUsername, signupEmail, signupPassword, userType === 'admin');
    if (!result.success) {
      setError(result.error);
    } else {
      onClose();
    }
  };

  const handleGoogleAuthSuccess = (user) => {
    onClose();
    // User is logged in via Google
  };

  const handleOTPSuccess = (user) => {
    onClose();
    // User is logged in via OTP
    window.location.reload(); // Reload to update auth state
  };

  if (!isOpen) return null;

  return (
    <div className="modal" onClick={onClose}>
      <div
        className="modal-content modal-relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>

        {mode === 'login' ? (
          <>
            <h2 className="modal-title">Welcome Back</h2>
            <p className="modal-subtitle">
              Sign in to your SkillDuels account
            </p>

            {/* Auth Method Selector */}
            <div className="auth-method-selector">
              <button
                type="button"
                className={`auth-method-btn ${authMethod === 'email' ? 'active' : ''}`}
                onClick={() => setAuthMethod('email')}
              >
                📧 Email
              </button>
              <button
                type="button"
                className={`auth-method-btn ${authMethod === 'google' ? 'active' : ''}`}
                onClick={() => setAuthMethod('google')}
              >
                🔵 Google
              </button>
              <button
                type="button"
                className={`auth-method-btn ${authMethod === 'otp' ? 'active' : ''}`}
                onClick={() => setAuthMethod('otp')}
              >
                📱 OTP
              </button>
            </div>

            {authMethod === 'otp' ? (
              <OTPLogin onSuccess={handleOTPSuccess} onCancel={() => setAuthMethod('email')} />
            ) : authMethod === 'google' ? (
              <>
                <div className="auth-divider">
                  <span>Continue with</span>
                </div>
                <GoogleAuthButton onSuccess={handleGoogleAuthSuccess} disabled={loading} />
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

                <form onSubmit={handleLogin}>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      placeholder="Enter your password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="form-btn" disabled={loading}>
                    {loading ? 'Signing In...' : 'Sign In'}
                  </button>
                </form>

                <div className="toggle-auth">
                  Don't have an account?{' '}
                  <button onClick={() => setMode('signup')}>Sign Up</button>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <h2 className="modal-title">Join SkillDuels</h2>
            <p className="modal-subtitle">
              Create your account and start competing
            </p>

            {/* Auth Method Selector for Signup */}
            <div className="auth-method-selector">
              <button
                type="button"
                className={`auth-method-btn ${authMethod === 'email' ? 'active' : ''}`}
                onClick={() => setAuthMethod('email')}
              >
                📧 Email
              </button>
              <button
                type="button"
                className={`auth-method-btn ${authMethod === 'google' ? 'active' : ''}`}
                onClick={() => setAuthMethod('google')}
              >
                🔵 Google
              </button>
            </div>

            {authMethod === 'google' ? (
              <>
                <div className="auth-divider">
                  <span>Sign up with</span>
                </div>
                <GoogleAuthButton onSuccess={handleGoogleAuthSuccess} disabled={loading} />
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

                <form onSubmit={handleSignup}>
                  <div className="form-group">
                    <label>Username</label>
                    <input
                      type="text"
                      placeholder="your_username"
                      value={signupUsername}
                      onChange={(e) => setSignupUsername(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      placeholder="Min 6 characters"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="form-btn" disabled={loading}>
                    {loading ? 'Creating Account...' : 'Create Account'}
                  </button>
                </form>

                <div className="toggle-auth">
                  Already have an account?{' '}
                  <button onClick={() => setMode('login')}>Sign In</button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
