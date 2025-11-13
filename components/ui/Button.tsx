
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent1' | 'accent2' | 'accent3' | 'error';
}

const Button: React.FC<ButtonProps> = ({ children, className = '', variant = 'primary', ...props }) => {
  const baseClasses = "border-2 rounded-full font-bold transition-all duration-150 ease-out";
  const hoverClasses = "hover:-translate-x-0.5 hover:-translate-y-0.5";
  const activeClasses = "active:translate-x-0.5 active:translate-y-0.5";

  const buttonStyle = {
    borderColor: 'var(--border-color)',
    boxShadow: '4px 4px 0 0 var(--shadow-color)',
    backgroundColor: 'var(--bg-color)',
    color: 'var(--text-color)',
  };

  const hoverStyle = {
      boxShadow: '6px 6px 0 0 var(--shadow-color)',
  };

  const activeStyle = {
      boxShadow: '2px 2px 0 0 var(--shadow-color)',
  };

  if (variant !== 'primary') {
    buttonStyle.backgroundColor = `var(--${variant}-color)`;
  }

  return (
    <button
      className={`${baseClasses} ${hoverClasses} ${activeClasses} ${className}`}
      style={buttonStyle}
      onMouseOver={(e) => {
        const target = e.currentTarget as HTMLButtonElement;
        Object.assign(target.style, hoverStyle);
      }}
      onMouseOut={(e) => {
        const target = e.currentTarget as HTMLButtonElement;
        Object.assign(target.style, { boxShadow: buttonStyle.boxShadow });
      }}
      onMouseDown={(e) => {
        const target = e.currentTarget as HTMLButtonElement;
        Object.assign(target.style, activeStyle);
      }}
      onMouseUp={(e) => {
        const target = e.currentTarget as HTMLButtonElement;
        Object.assign(target.style, hoverStyle);
      }}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
