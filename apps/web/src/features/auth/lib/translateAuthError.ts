export type AuthErrorKey =
  | 'auth.login.errors.invalidCredentials'
  | 'auth.login.errors.generic'
  | 'auth.signup.errors.emailExists'
  | 'auth.signup.errors.generic';

export function translateLoginError(status: number): AuthErrorKey {
  return status === 401 ? 'auth.login.errors.invalidCredentials' : 'auth.login.errors.generic';
}

export function translateSignupError(status: number): AuthErrorKey {
  return status === 409 ? 'auth.signup.errors.emailExists' : 'auth.signup.errors.generic';
}
