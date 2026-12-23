import React from 'react';

const ActionCard = ({ icon, title, description, buttonText, onClick }) => {
  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 249, 250, 0.9))',
      backdropFilter: 'blur(20px)',
      border: '2px solid rgba(59, 130, 246, 0.1)',
      borderRadius: '16px',
      padding: '2.5rem',
      textAlign: 'center',
      cursor: 'pointer',
      transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
      transform: 'translateY(0)',
      boxShadow: '0 8px 25px rgba(59, 130, 246, 0.1)',
      position: 'relative',
      overflow: 'hidden',
    }} 
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-10px) scale(1.02)';
      e.currentTarget.style.boxShadow = '0 15px 40px rgba(59, 130, 246, 0.2)';
      e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.3)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0) scale(1)';
      e.currentTarget.style.boxShadow = '0 8px 25px rgba(59, 130, 246, 0.1)';
      e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.1)';
    }}>
      <div style={{
        fontSize: '4rem',
        marginBottom: '1.5rem',
        display: 'inline-block',
        animation: 'iconFloat 3s ease-in-out infinite',
      }}>
        {icon}
      </div>
      <style>{`
        @keyframes iconFloat {
          0%, 100% { transform: translateY(0) rotateZ(0deg); }
          50% { transform: translateY(-10px) rotateZ(5deg); }
        }
      `}</style>
      <h3 style={{
        color: '#1e293b',
        fontSize: '1.5rem',
        fontWeight: '700',
        marginBottom: '1rem',
        margin: '0 0 1rem 0',
        lineHeight: '1.3',
      }}>
        {title}
      </h3>
      <p style={{
        color: '#64748b',
        fontSize: '1rem',
        marginBottom: '2rem',
        margin: '0 0 2rem 0',
        lineHeight: '1.7',
      }}>
        {description}
      </p>
      <button
        onClick={onClick}
        style={{
          background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
          color: '#fff',
          border: 'none',
          borderRadius: '12px',
          padding: '1rem 2rem',
          fontSize: '1rem',
          fontWeight: '700',
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          boxShadow: '0 8px 25px rgba(59, 130, 246, 0.35)',
          width: '100%',
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = 'translateY(-4px) scale(1.05)';
          e.target.style.boxShadow = '0 12px 35px rgba(59, 130, 246, 0.5)';
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = 'translateY(0) scale(1)';
          e.target.style.boxShadow = '0 8px 25px rgba(59, 130, 246, 0.35)';
        }}
      >
        {buttonText}
      </button>
    </div>
  );
};

export default ActionCard;
