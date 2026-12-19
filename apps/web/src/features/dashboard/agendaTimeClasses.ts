/** Width of the time column by page language: English times ("09:05 AM") are wider. */
const AGENDA_TIME_WIDTH_CLASSES: Readonly<Record<string, string>> = {
  he: 'w-[44px] sm:w-[48px]',
  en: 'w-[68px]',
};

const DEFAULT_AGENDA_TIME_WIDTH_CLASSES = AGENDA_TIME_WIDTH_CLASSES['he'] ?? '';

export function agendaTimeWidthClasses(locale: string): string {
  return AGENDA_TIME_WIDTH_CLASSES[locale] ?? DEFAULT_AGENDA_TIME_WIDTH_CLASSES;
}
