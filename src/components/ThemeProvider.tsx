import React, { useState, useEffect } from 'react';
import { Theme, ThemeContext } from '@/context/ThemeContext';
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('lumina_theme');
    return (saved as Theme) || 'minecraft';
  });
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.classList.remove('dark', 'light', 'ocean', 'neon', 'minecraft');
      root.classList.add(theme);
      if (theme !== 'light') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      localStorage.setItem('lumina_theme', theme);
    }
  }, [theme]);
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}