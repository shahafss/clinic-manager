import { isConfirmReply } from './confirmPattern';

describe('isConfirmReply', () => {
  it.each([
    '1',
    'yes',
    'YES',
    ' Yes ',
    'confirm',
    'confirmed',
    'ok',
    'okay',
    'כן',
    'אישור',
    'מאשר',
    'מאשרת',
    'Yes.',
    'ok!',
  ])('treats %p as a confirmation', (input) => {
    expect(isConfirmReply(input)).toBe(true);
  });

  it.each(['', '   ', 'maybe', 'no', '2', 'reschedule', 'cancel', 'לא', 'see you', 'ja'])(
    'does NOT treat %p as a confirmation',
    (input) => {
      expect(isConfirmReply(input)).toBe(false);
    },
  );
});
