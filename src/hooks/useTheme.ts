import { useEffect, useCallback, useState } from 'react';
import { useStore } from '../store/useStore';

export function useTheme() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);

  const [currentTheme, setCurrentTheme] = useState<'light' | 'dark' | 'system'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nytlabs_theme');
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    }
    return settings?.theme ?? 'system';
  });

  // Sync if settings load later
  useEffect(() => {
    if (settings?.theme && settings.theme !== currentTheme) {
      setCurrentTheme(settings.theme);
      localStorage.setItem('nytlabs_theme', settings.theme);
    }
  }, [settings?.theme]);

  const applyTheme = useCallback((t: 'light' | 'dark' | 'system') => {
    if (typeof document === 'undefined') return;
    const isDark =
      t === 'dark' ||
      (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    applyTheme(currentTheme);

    if (currentTheme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => applyTheme('system');
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [currentTheme, applyTheme]);

  const setTheme = async (t: 'light' | 'dark' | 'system') => {
    setCurrentTheme(t);
    localStorage.setItem('nytlabs_theme', t);
    applyTheme(t);
    await updateSettings({ theme: t });
  };

  const isDark =
    currentTheme === 'dark' ||
    (currentTheme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  return {
    theme: currentTheme,
    isDark,
    setTheme,
  };
}
