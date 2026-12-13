import { noteListItems } from './noteListItems';

const note = (id: string, appointmentId: string | null, createdAt: string) => ({
  id,
  appointmentId,
  createdAt,
});
const appointment = (id: string, startsAt: string, treatmentTypeId = 'tt-1') => ({
  id,
  startsAt,
  treatmentTypeId,
});

describe('noteListItems', () => {
  it('returns an empty list for no notes', () => {
    expect(noteListItems([], [appointment('a1', '2026-03-01T09:00:00.000Z')])).toEqual([]);
  });

  it('joins a linked note to its appointment and shows the appointment date', () => {
    const [item] = noteListItems(
      [note('n1', 'a1', '2026-03-02T10:00:00.000Z')],
      [appointment('a1', '2026-03-01T09:00:00.000Z', 'tt-9')],
    );
    expect(item?.appointment).toEqual({
      startsAt: '2026-03-01T09:00:00.000Z',
      treatmentTypeId: 'tt-9',
    });
    expect(item?.date).toBe('2026-03-01T09:00:00.000Z');
  });

  it('gives an unlinked note no appointment and its own createdAt', () => {
    const [item] = noteListItems([note('n1', null, '2026-03-02T10:00:00.000Z')], []);
    expect(item?.appointment).toBeNull();
    expect(item?.date).toBe('2026-03-02T10:00:00.000Z');
  });

  it('falls back to createdAt when the linked appointment is not in the list', () => {
    const [item] = noteListItems(
      [note('n1', 'missing', '2026-03-02T10:00:00.000Z')],
      [appointment('a1', '2026-01-01T09:00:00.000Z')],
    );
    expect(item?.appointment).toBeNull();
    expect(item?.date).toBe('2026-03-02T10:00:00.000Z');
  });

  it('sorts newest first by the displayed date', () => {
    const items = noteListItems(
      [
        note('old', null, '2026-01-01T09:00:00.000Z'),
        note('new', null, '2026-05-01T09:00:00.000Z'),
        note('mid', null, '2026-03-01T09:00:00.000Z'),
      ],
      [],
    );
    expect(items.map((i) => i.note.id)).toEqual(['new', 'mid', 'old']);
  });

  it("sorts a note written today for last month's appointment by the appointment's date", () => {
    const items = noteListItems(
      [
        note('late-written', 'a-old', '2026-06-10T09:00:00.000Z'),
        note('unlinked', null, '2026-06-01T09:00:00.000Z'),
      ],
      [appointment('a-old', '2026-05-10T09:00:00.000Z')],
    );
    expect(items.map((i) => i.note.id)).toEqual(['unlinked', 'late-written']);
    expect(items[1]?.date).toBe('2026-05-10T09:00:00.000Z');
  });

  it('sorts a note with a missing appointment by its own createdAt', () => {
    const items = noteListItems(
      [
        note('orphan', 'gone', '2026-06-10T09:00:00.000Z'),
        note('linked', 'a1', '2026-06-11T09:00:00.000Z'),
      ],
      [appointment('a1', '2026-05-01T09:00:00.000Z')],
    );
    expect(items.map((i) => i.note.id)).toEqual(['orphan', 'linked']);
  });

  it('keeps input order for equal dates (stable)', () => {
    const same = '2026-03-01T09:00:00.000Z';
    const items = noteListItems(
      [note('first', null, same), note('second', null, same), note('third', null, same)],
      [],
    );
    expect(items.map((i) => i.note.id)).toEqual(['first', 'second', 'third']);
  });

  it('keeps input order for a linked and an unlinked note on the same instant', () => {
    const same = '2026-03-01T09:00:00.000Z';
    const items = noteListItems(
      [note('unlinked', null, same), note('linked', 'a1', '2026-04-01T00:00:00.000Z')],
      [appointment('a1', same)],
    );
    expect(items.map((i) => i.note.id)).toEqual(['unlinked', 'linked']);
  });

  it('does not mutate its inputs', () => {
    const notes = [
      note('a', null, '2026-01-01T00:00:00.000Z'),
      note('b', null, '2026-02-01T00:00:00.000Z'),
    ];
    const copy = [...notes];
    noteListItems(notes, []);
    expect(notes).toEqual(copy);
  });

  it('keeps the original note object on each item', () => {
    const n = note('a', null, '2026-01-01T00:00:00.000Z');
    expect(noteListItems([n], [])[0]?.note).toBe(n);
  });
});
