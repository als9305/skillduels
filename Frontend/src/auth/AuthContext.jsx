import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authToken, setAuthToken] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  // Initialize auth from localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      setAuthToken(token);
      setCurrentUser(JSON.parse(user));
      setIsAuthenticated(true);
    }
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      // Validate input before sending
      if (!email || !password) {
        return { success: false, error: 'Email and password are required' };
      }

      const trimmedEmail = email.trim().toLowerCase();
      const trimmedPassword = password.trim();

      if (!trimmedEmail || !trimmedPassword) {
        return { success: false, error: 'Email and password cannot be empty' };
      }

      console.log('Login attempt with:', { email: trimmedEmail }); // Don't log password
      
      const response = await axios.post(`${API_URL}/auth/login`, {
        email: trimmedEmail,
        password: trimmedPassword
      }, {
        headers: {
          'Content-Type': 'application/json'
        },
        validateStatus: (status) => status < 500 // Don't throw on 4xx errors
      });

      console.log('Login response:', response.data); // Debug log

      if (response.data && response.data.success) {
        const { token, user } = response.data;
        setAuthToken(token);
        setCurrentUser(user);
        setIsAuthenticated(true);
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        return { success: true, user };
      } else {
        return { success: false, error: response.data?.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error); // Debug log
      
      // Handle different error types
      if (error.response) {
        // Server responded with error status
        const message = error.response.data?.message || error.response.data?.error || 'Login failed';
        
        // Provide more helpful error messages
        if (message.includes('Invalid email or password')) {
          return { 
            success: false, 
            error: 'The email or password you entered is incorrect. Please try again or sign up if you don\'t have an account.' 
          };
        }
        
        return { success: false, error: message };
      } else if (error.request) {
        // Request was made but no response received
        return { success: false, error: 'Unable to connect to server. Please check your connection and make sure the backend server is running.' };
      } else {
        // Something else happened
        return { success: false, error: error.message || 'Login failed' };
      }
    } finally {
      setLoading(false);
    }
  };

  const signup = async (username, email, password, isAdmin = false) => {
    setLoading(true);
    try {
      console.log('Signup attempt with:', { username, email, password, isAdmin }); // Debug log
      
      const response = await axios.post(`${API_URL}/auth/register`, {
        username: username.trim(),
        email: email.trim(),
        password: password.trim(),
        isAdmin: isAdmin || false
      });

      console.log('Signup response:', response.data); // Debug log

      if (response.data.success) {
        const { token, user } = response.data;
        setAuthToken(token);
        setCurrentUser(user);
        setIsAuthenticated(true);
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        return { success: true, user };
      } else {
        return { success: false, error: response.data.message || 'Signup failed' };
      }
    } catch (error) {
      console.error('Signup error:', error); // Debug log
      const message = error.response?.data?.message || error.message || 'Signup failed';
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async (idToken, email, name, isAdmin = false) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/auth/google`, {
        idToken,
        email,
        name,
        isAdmin
      });

      if (response.data.success) {
        const { token, refreshToken, user } = response.data;
        setAuthToken(token);
        setCurrentUser(user);
        setIsAuthenticated(true);
        localStorage.setItem('token', token);
        if (refreshToken) {
          localStorage.setItem('refreshToken', refreshToken);
        }
        localStorage.setItem('user', JSON.stringify(user));
        return { success: true, user };
      } else {
        return { success: false, error: response.data.message || 'Google login failed' };
      }
    } catch (error) {
      console.error('Google login error:', error);
      const message = error.response?.data?.message || error.message || 'Google login failed';
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider
      value={{
        authToken,
        currentUser,
        isAuthenticated,
        loading,
        login,
        signup,
        googleLogin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;