export const themes = ['light', 'dark', 'system'] as const;
export type Theme = (typeof themes)[number];

const media = window.matchMedia('(prefers-color-scheme: dark)');

export const getTheme = (): Theme =>
  themes.find((theme) => theme === localStorage.getItem('theme')) ?? 'system';

function applyTheme() {
  const theme = getTheme();
  const dark = theme === 'dark' || (theme === 'system' && media.matches);
  document.documentElement.classList.toggle('dark', dark);
}

export function setTheme(theme: Theme) {
  localStorage.setItem('theme', theme);
  applyTheme();
}

media.addEventListener('change', applyTheme);
applyTheme();

window.dispatchEvent(new Event('themechange'));
export function subscribeTheme(callback: () => void) {
  window.addEventListener('themechange', callback);
  return () => window.removeEventListener('themechange', callback);
}
