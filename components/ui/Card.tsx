
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  const cardStyle = {
    backgroundColor: 'var(--bg-color)',
    border: '2px solid var(--border-color)',
    boxShadow: '6px 6px 0 0 var(--shadow-color)',
  };

  return (
    <div style={cardStyle} className={`rounded-2xl p-4 transition-all duration-200 ease-in-out ${className}`}>
      {children}
    </div>
  );
};

export default Card;
