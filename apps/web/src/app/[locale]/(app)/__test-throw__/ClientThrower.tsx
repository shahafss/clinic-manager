'use client';

export function ClientThrower(): never {
  throw new Error('Intentional test render error — triggers error.tsx boundary');
}
