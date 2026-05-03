import { useThemeContext } from '@/hooks/use-theme-context';
/**
 * Hook to access the global theme state.
 * Refactored to use the centralized ThemeProvider context to prevent 'Invalid Hook Call'
 * and ensure state synchronization across the IDE.
 */
export function useTheme() {
  const { theme, setTheme } = useThemeContext();
  const isDark = theme !== 'light';
  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };
  return { isDark, theme, setTheme, toggleTheme };
}