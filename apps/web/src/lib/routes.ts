export const APP_ROUTE_SEGMENTS = ['dashboard', 'calendar', 'patients', 'treatment-types'] as const;

export type AppRouteSegment = (typeof APP_ROUTE_SEGMENTS)[number];

export const HOME_PATH = '/dashboard';
export const LOGIN_PATH = '/login';
export const GUEST_PATHS = ['/login', '/signup', '/forgot-password', '/reset-password'] as const;
