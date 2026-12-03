import { type Locale } from './i18n';

const DIFFICULTY_ALIASES: Record<'easy' | 'medium' | 'hard', string[]> = {
  easy: ['easy', 'facil', 'fácil'],
  medium: ['medium', 'media', 'medio', 'intermediate'],
  hard: ['hard', 'dificil', 'difícil', 'difficult'],
};

const DIFFICULTY_LABELS: Record<Locale, Record<'easy' | 'medium' | 'hard', string>> = {
  es: { easy: 'Fácil', medium: 'Media', hard: 'Difícil' },
  en: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
};

function normalizeDifficulty(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function localizeDifficulty(value: string | undefined | null, locale: Locale): string {
  if (value == null) return '';
  const raw = String(value).trim();
  if (!raw || raw === '---') return '';

  const normalized = normalizeDifficulty(raw);
  for (const key of Object.keys(DIFFICULTY_ALIASES) as Array<'easy' | 'medium' | 'hard'>) {
    const aliases = DIFFICULTY_ALIASES[key].map(normalizeDifficulty);
    if (aliases.includes(normalized)) {
      return DIFFICULTY_LABELS[locale][key];
    }
  }

  return raw;
}
