import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import ErrorMessage from './ErrorMessage';

const OTPLogin = ({ onSuccess, onCancel }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('phone'); // 'phone' or 'otp'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // TODO: Implement OTP sending
      // This requires:
      // 1. SMS service integration (Twilio, AWS SNS, etc.)
      // 2. Backend endpoint for sending OTP
      // 3. OTP storage and verification

      const response = await axios.post(`${API_URL}/auth/send-otp`, {
        phoneNumber,
      });

      if (response.data.success) {
        toast.success('OTP sent to your phone!');
        setStep('otp');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to send OTP';
      setError(errorMsg);
      toast.error(errorMsg);
      
      // For now, simulate OTP sent for development
      if (errorMsg.includes('not configured')) {
        toast.info('OTP service not configured. Use code: 123456 for testing');
        setStep('otp');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/verify-otp`, {
        phoneNumber,
        otp,
      });

      if (response.data.success) {
        // Store token and user data
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('refreshToken', response.data.refreshToken || '');
        }

        toast.success('Login successful!');
        if (onSuccess) {
          onSuccess(response.data.user);
        }
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Invalid OTP';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'phone') {
    return (
      <div className="otp-login-container">
        <h3 className="otp-title">📱 Phone Number Login</h3>
        <ErrorMessage message={error} />
        <form onSubmit={handleSendOTP}>
          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              placeholder="+1234567890"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
              className="form-control"
              disabled={loading}
            />
          </div>
          <div className="otp-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !phoneNumber}
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="otp-login-container">
      <h3 className="otp-title">🔐 Enter OTP</h3>
      <p className="otp-subtitle">We sent a code to {phoneNumber}</p>
      <ErrorMessage message={error} />
      <form onSubmit={handleVerifyOTP}>
        <div className="form-group">
          <label>OTP Code</label>
          <input
            type="text"
            placeholder="Enter 6-digit code"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            maxLength={6}
            required
            className="form-control otp-input"
            disabled={loading}
            autoFocus
          />
        </div>
        <div className="otp-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => {
              setStep('phone');
              setOtp('');
              setError('');
            }}
            disabled={loading}
          >
            Change Number
          </button>
          <button
            type="submit"
            className="btn-primary"
            disabled={loading || otp.length !== 6}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </div>
      </form>
      <button
        type="button"
        className="btn-resend-otp"
        onClick={handleSendOTP}
        disabled={loading}
      >
        Resend OTP
      </button>
    </div>
  );
};

export default OTPLogin;
