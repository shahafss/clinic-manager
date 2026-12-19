import { isSameLocalDay } from '../date/display';

/** 'time' when the event happened on `now`'s local day, otherwise 'date'. */
export function activityWhen(iso: string, now: Date): 'time' | 'date' {
  return isSameLocalDay(iso, now) ? 'time' : 'date';
}
