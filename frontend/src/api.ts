const API_BASE = '/api/v1';

function getToken(): string | null {
  return localStorage.getItem('token');
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: { field: string; message: string }[];
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    return {
      success: false,
      message: json.message || res.statusText || 'Request failed',
      errors: json.errors,
    };
  }

  return json as ApiResponse<T>;
}

export const api = {
  auth: {
    register: (email: string, password: string, name?: string) =>
      request<{ user: User; token: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      }),
    login: (email: string, password: string) =>
      request<{ user: User; token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    me: () => request<{ user: User }>('/auth/me'),
  },
  tasks: {
    list: () => request<{ tasks: Task[] }>('/tasks'),
    get: (id: string) => request<{ task: Task }>(`/tasks/${id}`),
    create: (title: string, description?: string, completed?: boolean) =>
      request<{ task: Task }>('/tasks', {
        method: 'POST',
        body: JSON.stringify({ title, description, completed }),
      }),
    update: (id: string, data: { title?: string; description?: string; completed?: boolean }) =>
      request<{ task: Task }>(`/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request<unknown>(`/tasks/${id}`, { method: 'DELETE' }),
  },
};

export function setToken(token: string) {
  localStorage.setItem('token', token);
}

export function clearToken() {
  localStorage.removeItem('token');
}
