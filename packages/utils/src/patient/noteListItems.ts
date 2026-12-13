export interface NoteListItem<N> {
  readonly note: N;
  readonly appointment: { readonly startsAt: string; readonly treatmentTypeId: string } | null;
  /** appointment.startsAt when linked and found, else note.createdAt */
  readonly date: string;
}

/** Every note joined to its appointment, newest first by the date each note shows (stable for ties). */
export function noteListItems<
  N extends { readonly appointmentId: string | null; readonly createdAt: string },
  A extends { readonly id: string; readonly startsAt: string; readonly treatmentTypeId: string },
>(notes: readonly N[], appointments: readonly A[]): NoteListItem<N>[] {
  const byId = new Map(appointments.map((a) => [a.id, a]));
  return notes
    .map((note): NoteListItem<N> => {
      const linked = note.appointmentId === null ? undefined : byId.get(note.appointmentId);
      const appointment = linked
        ? { startsAt: linked.startsAt, treatmentTypeId: linked.treatmentTypeId }
        : null;
      return { note, appointment, date: appointment ? appointment.startsAt : note.createdAt };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
