
import React from 'react';
import Button from './ui/Button';

interface HeaderProps {
  theme: string;
  onThemeToggle: () => void;
}

const Header: React.FC<HeaderProps> = ({ theme, onThemeToggle }) => {
  return (
    <header className="flex justify-between items-center">
      <h1 className="text-3xl" style={{ letterSpacing: '-1.5px' }}>
        <span className="font-bold">Drex</span><span className="font-light">Banana</span> 🍌
      </h1>
      <Button onClick={onThemeToggle} className="p-2 text-xl w-10 h-10 flex items-center justify-center">
        {theme === 'light' ? '🌙' : '☀️'}
      </Button>
    </header>
  );
};

export default Header;
