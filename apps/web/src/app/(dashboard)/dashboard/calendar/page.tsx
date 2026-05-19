import { CalendarPageClient } from './CalendarPageClient';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Calendar' };

export default function CalendarPage() {
  return <CalendarPageClient />;
}
