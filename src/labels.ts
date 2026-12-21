import { getLanguage } from 'obsidian';

const zh = getLanguage().startsWith('zh');
export function t(en: string, cn: string) { return zh ? cn : en; }
export const names = {
  focusTime: t('Focus', '工作钟'),
  shortBreak: t('Short break', '短休息'),
  longBreak: t('Long break', '长休息')
};

export function formatTotal(ms: number) {
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
  return [h && h + t('h', ' 时'), m && m + t('m', ' 分'), (!h && !m || s % 60) && s % 60 + t('s', ' 秒')].filter(Boolean).join(' ');
}
