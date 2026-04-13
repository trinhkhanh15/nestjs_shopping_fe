export function getToken() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('access_token');
}

export function setToken(token: string) {
  window.localStorage.setItem('access_token', token);
}

export function clearToken() {
  window.localStorage.removeItem('access_token');
}

