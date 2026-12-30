import { useEffect, useState } from 'react';

export type Lang = 'en' | 'zh';

export const LANG_STORAGE_KEY = 'hwk-lang';
export const LANG_EVENT = 'hwk:lang-change';

export function getLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {}
  return 'en';
}

export function setLang(next: Lang): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {}
  document.documentElement.lang = next === 'zh' ? 'zh-Hans' : 'en';
  document.documentElement.dataset.lang = next;
  window.dispatchEvent(new CustomEvent<Lang>(LANG_EVENT, { detail: next }));
}

export function useLang(): Lang {
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    setLangState(getLang());
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<Lang>).detail;
      if (detail === 'en' || detail === 'zh') setLangState(detail);
      else setLangState(getLang());
    };
    window.addEventListener(LANG_EVENT, handler);
    return () => window.removeEventListener(LANG_EVENT, handler);
  }, []);

  return lang;
}
