import React from 'react';

const StatCard = ({ icon, label, value, color = '#3b82f6', trend, unit, progress }) => {
  const colorMap = {
    blue: '#3b82f6',
    purple: '#8b5cf6',
    green: '#10b981',
    orange: '#f59e0b',
    pink: '#ec4899',
  };
  
  const cardColor = colorMap[color] || color;

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 249, 250, 0.9))',
      backdropFilter: 'blur(20px)',
      border: `2px solid rgba(59, 130, 246, 0.1)`,
      borderRadius: '16px',
      padding: '1.5rem',
      transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.1)',
      position: 'relative',
      overflow: 'hidden',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
      e.currentTarget.style.boxShadow = '0 12px 35px rgba(59, 130, 246, 0.15)';
      e.currentTarget.style.borderColor = `rgba(${cardColor === '#3b82f6' ? '59, 130, 246' : cardColor === '#8b5cf6' ? '139, 92, 246' : '16, 185, 129'}, 0.3)`;
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0) scale(1)';
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.1)';
      e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.1)';
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '1rem',
      }}>
        <div style={{
          background: `linear-gradient(135deg, rgba(${cardColor === '#3b82f6' ? '59, 130, 246' : cardColor === '#8b5cf6' ? '139, 92, 246' : cardColor === '#10b981' ? '16, 185, 129' : '245, 158, 11'}, 0.15), rgba(${cardColor === '#3b82f6' ? '139, 92, 246' : cardColor === '#8b5cf6' ? '236, 72, 153' : cardColor === '#10b981' ? '5, 150, 105' : '249, 115, 22'}, 0.1))`,
          borderRadius: '12px',
          padding: '0.75rem',
          fontSize: '1.75rem',
          border: `2px solid rgba(${cardColor === '#3b82f6' ? '59, 130, 246' : cardColor === '#8b5cf6' ? '139, 92, 246' : cardColor === '#10b981' ? '16, 185, 129' : '245, 158, 11'}, 0.2)`,
        }}>
          {icon}
        </div>
        {trend && (
          <div style={{
            color: trend > 0 ? '#10b981' : '#ef4444',
            fontSize: '0.75rem',
            fontWeight: '700',
            background: trend > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            padding: '0.25rem 0.5rem',
            borderRadius: '6px',
          }}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p style={{
        color: '#64748b',
        fontSize: '0.875rem',
        margin: '0 0 0.5rem 0',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
      }}>
        {label}
      </p>
      <p style={{
        background: `linear-gradient(90deg, ${cardColor}, ${cardColor === '#3b82f6' ? '#8b5cf6' : cardColor === '#8b5cf6' ? '#ec4899' : cardColor === '#10b981' ? '#059669' : '#f97316'})`,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        fontSize: '2rem',
        fontWeight: '900',
        margin: '0 0 0.5rem 0',
        lineHeight: '1.2',
      }}>
        {value} {unit && <span style={{ fontSize: '1rem', fontWeight: '600', color: '#64748b', WebkitTextFillColor: '#64748b' }}>{unit}</span>}
      </p>
      {progress !== undefined && (
        <div style={{
          width: '100%',
          height: '6px',
          background: 'rgba(59, 130, 246, 0.1)',
          borderRadius: '6px',
          marginTop: '0.75rem',
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${progress}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${cardColor}, ${cardColor === '#3b82f6' ? '#8b5cf6' : cardColor === '#8b5cf6' ? '#ec4899' : cardColor === '#10b981' ? '#059669' : '#f97316'})`,
            borderRadius: '6px',
            transition: 'width 0.5s ease',
          }}></div>
        </div>
      )}
    </div>
  );
};

export default StatCard;
