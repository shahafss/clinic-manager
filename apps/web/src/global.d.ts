type Messages = typeof import('../messages/he.json');

declare global {
  interface IntlMessages extends Messages {}
}

export {};
