import type { GreetingPeriod } from '@clinic/utils/dashboard';

/** Message keys (namespace `dashboard`) of the greeting, by period; `generic` is the pre-mount one. */
export type GreetingKey = GreetingPeriod | 'generic';

export const GREETING_WITH_NAME_KEYS: Readonly<Record<GreetingKey, string>> = {
  generic: 'hero.greetingGeneric',
  morning: 'hero.greetingMorning',
  afternoon: 'hero.greetingAfternoon',
  evening: 'hero.greetingEvening',
  night: 'hero.greetingNight',
};

export const GREETING_NO_NAME_KEYS: Readonly<Record<GreetingKey, string>> = {
  generic: 'hero.greetingNoName.generic',
  morning: 'hero.greetingNoName.morning',
  afternoon: 'hero.greetingNoName.afternoon',
  evening: 'hero.greetingNoName.evening',
  night: 'hero.greetingNoName.night',
};
