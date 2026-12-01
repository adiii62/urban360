export const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || '';

export async function apiFetch(path: string, options?: RequestInit): Promise<Response> {
  const url = `${API_BASE_URL}${path}`;
  return fetch(url, {
    credentials: 'include',
    ...options
  });
}
