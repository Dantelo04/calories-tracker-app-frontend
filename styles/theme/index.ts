import { darkTheme } from '../tokens/dark';
import { typography } from './typography';
import { lightTheme } from '../tokens/light';

export const radius = {
  card: 20,
  inner: 14,
  pill: 999,
};

const motion = {
  duration: { fast: 260, base: 340 },
  stagger: 65,
  baseDelay: 50,
  maxSteps: 7,
};

export const createTheme = (colorScheme: 'light' | 'dark') => {
  const colors = colorScheme === 'light' ? lightTheme.colors : darkTheme.colors;

  return {
    colors,
    typography,
    radius,
    motion,
    isDark: colorScheme === 'dark',
  };
};

export type Theme = ReturnType<typeof createTheme>;
