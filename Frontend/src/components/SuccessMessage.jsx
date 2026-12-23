import React, { useEffect, useState } from 'react';

const SuccessMessage = ({ message, duration = 5000 }) => {
  const [visible, setVisible] = useState(!!message);

  useEffect(() => {
    if (message) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), duration);
      return () => clearTimeout(timer);
    }
  }, [message, duration]);

  if (!visible || !message) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '24px',
      right: '24px',
      zIndex: 9999,
      animation: 'slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    }}>
      <div style={{
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 249, 250, 0.9))',
        backdropFilter: 'blur(20px)',
        border: '2px solid rgba(16, 185, 129, 0.3)',
        borderRadius: '12px',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        color: '#059669',
        fontSize: '14px',
        fontWeight: '600',
        boxShadow: '0 8px 25px rgba(16, 185, 129, 0.2)',
        maxWidth: '400px',
      }}>
        <span style={{ fontSize: '18px' }}>✓</span>
        <span>{message}</span>
      </div>
    </div>
  );
};

export default SuccessMessage;