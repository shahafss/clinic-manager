import { mixSegments } from './mixSegments';

describe('mixSegments', () => {
  it('drops zero counts', () => {
    const result = mixSegments([
      { name: 'Massage', color: '#A8C0FF', count: 5 },
      { name: 'Idle', color: '#FFC0A8', count: 0 },
      { name: 'Physio', color: '#C0FFA8', count: 2 },
    ]);
    expect(result.map((s) => s.name)).toEqual(['Massage', 'Physio']);
  });

  it("keeps the server's order (not re-sorted)", () => {
    const result = mixSegments([
      { name: 'Small', color: '#111111', count: 1 },
      { name: 'Big', color: '#222222', count: 9 },
      { name: 'Mid', color: '#333333', count: 4 },
    ]);
    expect(result.map((s) => s.name)).toEqual(['Small', 'Big', 'Mid']);
  });

  it('keeps name, colour and count, and grow equals the count', () => {
    expect(mixSegments([{ name: 'Massage', color: '#A8C0FF', count: 7 }])).toEqual([
      { name: 'Massage', color: '#A8C0FF', count: 7, grow: 7 },
    ]);
  });

  it('returns an empty list for empty input and when every count is zero', () => {
    expect(mixSegments([])).toEqual([]);
    expect(mixSegments([{ name: 'A', color: '#111111', count: 0 }])).toEqual([]);
  });
});
