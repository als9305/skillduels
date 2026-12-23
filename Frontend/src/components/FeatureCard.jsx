import React from 'react';

const FeatureCard = ({ icon, title, desc, color }) => {
  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.6) 0%, rgba(15, 23, 42, 0.4) 100%)',
      backdropFilter: 'blur(10px)',
      border: `1px solid ${color}40`,
      borderRadius: '16px',
      padding: '24px',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      transform: 'translateY(0)',
      cursor: 'pointer',
    }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-8px)';
        e.currentTarget.style.background = `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`;
        e.currentTarget.style.boxShadow = `0 20px 40px ${color}30`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.background = 'linear-gradient(135deg, rgba(15, 23, 42, 0.6) 0%, rgba(15, 23, 42, 0.4) 100%)';
        e.currentTarget.style.boxShadow = 'none';
      }}>
      <div style={{ fontSize: '32px', marginBottom: '16px' }}>{icon}</div>
      <h3 style={{
        color: '#fff',
        fontSize: '18px',
        fontWeight: '600',
        margin: '0 0 8px 0',
      }}>
        {title}
      </h3>
      <p style={{
        color: '#cbd5e0',
        fontSize: '13px',
        lineHeight: '1.6',
        margin: '0',
      }}>
        {desc}
      </p>
    </div>
  );
};

export default FeatureCard;
