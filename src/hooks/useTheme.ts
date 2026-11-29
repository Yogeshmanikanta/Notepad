import { useEffect, useCallback } from 'react';
import { useStore } from '../store/useStore';

export function useTheme() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);

  const theme = settings?.theme ?? 'system';

  const getEffectiveTheme = useCallback((): 'light' | 'dark' => {
    if (theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    }
    return theme;
  }, [theme]);

  const applyTheme = useCallback(() => {
    const effective = getEffectiveTheme();
    if (effective === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [getEffectiveTheme]);

  useEffect(() => {
    applyTheme();

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => applyTheme();
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [theme, applyTheme]);

  const setTheme = async (t: 'light' | 'dark' | 'system') => {
    await updateSettings({ theme: t });
  };

  return {
    theme,
    isDark: getEffectiveTheme() === 'dark',
    setTheme,
  };
}
