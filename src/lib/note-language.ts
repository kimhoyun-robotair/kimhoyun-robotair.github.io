export type NoteLanguage = 'ko' | 'en';

export const noteLanguages = [
  { id: 'ko', label: 'KOR', name: 'Korean' },
  { id: 'en', label: 'ENG', name: 'English' },
] as const;

export const noteSlug = (id: string) => id.replace(/^(?:ko|en)\//, '');
export const noteLanguage = (id: string): NoteLanguage => id.startsWith('ko/') ? 'ko' : 'en';
export const noteIndexUrl = (lang: NoteLanguage) => lang === 'ko' ? '/wiki/ko/' : '/wiki/';

// English notes retain their original public URLs after moving into the en/ folder.
export const noteUrl = (id: string) => `${noteIndexUrl(noteLanguage(id))}${noteSlug(id)}/`;
