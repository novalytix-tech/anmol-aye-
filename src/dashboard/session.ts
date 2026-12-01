import { STAFF_TOKEN_KEY } from '../lib/staffSession';

/** Reception session token. sessionStorage: it is gone when the tab or browser closes. */
const KEY = STAFF_TOKEN_KEY;

export const readToken = (): string | null => {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const storeToken = (token: string) => {
  try {
    window.sessionStorage.setItem(KEY, token);
  } catch {
    // Storage blocked: the session still works until the page is reloaded.
  }
};

export const clearToken = () => {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
};
