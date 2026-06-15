export interface TreatmentTypePaletteSwatch {
  name: string;
  hex: string;
}

export const TREATMENT_TYPE_PALETTE: TreatmentTypePaletteSwatch[] = [
  { name: 'Terracotta', hex: '#c97b5a' },
  { name: 'Sage', hex: '#7e8a6f' },
  { name: 'Sand', hex: '#d9af86' },
  { name: 'Mist', hex: '#8aa0a6' },
  { name: 'Gold', hex: '#c6a24f' },
  { name: 'Clay', hex: '#a9745c' },
  { name: 'Plum', hex: '#9b7aa0' },
  { name: 'Forest', hex: '#5f7355' },
  { name: 'Rose', hex: '#c98a8a' },
];

export function colorNameFromHex(hex: string): string {
  const match = TREATMENT_TYPE_PALETTE.find((p) => p.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.name : 'Custom';
}
