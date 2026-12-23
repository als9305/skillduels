import React, { useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../auth/useAuth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const GoogleAuthButton = ({ onSuccess, disabled, userType = 'regular' }) => {
  const buttonRef = useRef(null);
  const navigate = useNavigate();
  const { googleLogin } = useAuth();

  const handleCredentialResponse = useCallback(async (response) => {
    try {
      if (disabled) return;

      // Decode the credential to get user info (basic decode, backend should verify)
      const credentialParts = response.credential.split('.');
      if (credentialParts.length !== 3) {
        toast.error('Invalid Google credential');
        return;
      }

      // Decode payload (simple base64 decode - backend should verify with Google)
      const payload = JSON.parse(atob(credentialParts[1]));
      const email = payload.email;
      const name = payload.name || email.split('@')[0];

      // Send to backend
      const result = await googleLogin(response.credential, email, name, userType === 'admin');

      if (result.success) {
        toast.success('Google login successful!');
        if (onSuccess) {
          onSuccess(result.user);
        } else {
          // Default redirect based on user type
          const user = result.user || JSON.parse(localStorage.getItem('user') || '{}');
          if (user.isAdmin) {
            navigate('/admin');
          } else {
            navigate('/dashboard');
          }
        }
      } else {
        toast.error(result.error || 'Google login failed');
      }
    } catch (error) {
      console.error('Google auth error:', error);
      toast.error('Failed to authenticate with Google');
    }
  }, [disabled, googleLogin, userType, onSuccess, navigate]);

  useEffect(() => {
    // Wait for Google library to load
    const initGoogleSignIn = () => {
      if (typeof window !== 'undefined' && window.google && window.google.accounts && buttonRef.current && GOOGLE_CLIENT_ID) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
        });

        window.google.accounts.id.renderButton(
          buttonRef.current,
          {
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            type: 'standard',
          }
        );
      } else if (!GOOGLE_CLIENT_ID) {
        console.warn('Google Client ID not found in environment variables. Add VITE_GOOGLE_CLIENT_ID to .env');
      }
    };

    // Check if Google library is already loaded
    if (window.google && window.google.accounts) {
      initGoogleSignIn();
    } else {
      // Wait for library to load
      const checkGoogle = setInterval(() => {
        if (window.google && window.google.accounts) {
          clearInterval(checkGoogle);
          initGoogleSignIn();
        }
      }, 100);

      // Timeout after 5 seconds
      setTimeout(() => {
        clearInterval(checkGoogle);
        if (!window.google || !window.google.accounts) {
          console.error('Google Sign-In library failed to load');
        }
      }, 5000);
    }

    return () => {
      // Cleanup
    };
  }, [handleCredentialResponse]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <button
        type="button"
        className="btn-google-auth"
        disabled={true}
        onClick={() => toast.error('Google Client ID not configured. Add VITE_GOOGLE_CLIENT_ID to your .env file.')}
      >
        <svg className="google-icon" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>
    );
  }

  return (
    <div ref={buttonRef} className="google-signin-wrapper"></div>
  );
};

export default GoogleAuthButton;
