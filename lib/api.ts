import { API_BASE_URL } from '@/constants/api';

export type ApiError = {
  statusCode: number;
  message: string | string[];
  error?: string;
};

async function handleResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  const data = text ? (JSON.parse(text) as T | ApiError) : ({} as T);

  if (!res.ok) {
    const err = data as ApiError;
    throw new Error(
      Array.isArray(err.message) ? err.message.join(', ') : err.message ?? res.statusText
    );
  }

  return data as T;
}

/** Unauthenticated request (login, register, refresh). */
export async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, ...init } = options;
  const url = `${API_BASE_URL}${path}`;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  };
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...init, headers });
  return handleResponse<T>(res);
}

/** Bridge for token refresh: get token, get refresh token, save new tokens, logout. */
export type AuthBridge = {
  getToken: () => string | null;
  getRefreshToken: () => Promise<string | null>;
  setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
};

let authBridge: AuthBridge | null = null;

export function setAuthBridge(bridge: AuthBridge | null): void {
  authBridge = bridge;
}

/**
 * Authenticated request. Uses bridge for token; on 401 tries refresh once and retries.
 * Call only when authenticated (bridge set and getToken() non-null).
 */
export async function apiRequestWithAuth<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  if (!authBridge) throw new Error('Auth bridge not set');
  const token = authBridge.getToken();
  if (!token) throw new Error('Not authenticated');

  const url = `${API_BASE_URL}${path}`;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
    Authorization: `Bearer ${token}`,
  };
  let res = await fetch(url, { ...init, headers });

  if (res.status === 401) {
    const refreshToken = await authBridge.getRefreshToken();
    if (!refreshToken) {
      await authBridge.logout();
      throw new Error('Session expired');
    }
    try {
      const refreshRes = await refreshTokens(refreshToken);
      await authBridge.setTokens(refreshRes.accessToken, refreshRes.refreshToken);
      const newToken = authBridge.getToken();
      if (!newToken) throw new Error('Token not set after refresh');
      const retryHeaders: HeadersInit = {
        ...headers,
        Authorization: `Bearer ${newToken}`,
      };
      res = await fetch(url, { ...init, headers: retryHeaders });
    } catch (e) {
      await authBridge.logout();
      throw e instanceof Error ? e : new Error('Session expired');
    }
  }

  return handleResponse<T>(res);
}

// --- Auth ---

export type User = { id: string; email: string; name?: string };

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
  user: User;
};

export type RefreshResponse = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
};

export async function refreshTokens(refreshToken: string): Promise<RefreshResponse> {
  return apiRequest<RefreshResponse>('/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function register(
  email: string,
  password: string,
  name?: string
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, name: name || undefined }),
  });
}

// --- Money Flows ---

export type MoneyFlow = {
  _id: string;
  name: string;
  description: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
};

export async function getMoneyFlows(): Promise<MoneyFlow[]> {
  return apiRequestWithAuth<MoneyFlow[]>('/money-flows');
}

export async function createMoneyFlow(body: {
  name: string;
  description?: string;
}): Promise<MoneyFlow> {
  return apiRequestWithAuth<MoneyFlow>('/money-flows', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateMoneyFlow(
  id: string,
  body: { name?: string; description?: string }
): Promise<MoneyFlow> {
  return apiRequestWithAuth<MoneyFlow>(`/money-flows/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function deleteMoneyFlow(id: string): Promise<void> {
  return apiRequestWithAuth<void>(`/money-flows/${id}`, { method: 'DELETE' });
}

// --- Categories ---

export type CategoryType = 'income' | 'expense' | 'investment';

export type Category = {
  _id: string;
  name: string;
  type: CategoryType;
  icon?: string;
  moneyFlowId: string;
  createdAt: string;
  updatedAt: string;
};

export async function getCategories(
  moneyFlowId: string,
  type?: CategoryType
): Promise<Category[]> {
  const query = type ? `?moneyFlowId=${moneyFlowId}&type=${type}` : `?moneyFlowId=${moneyFlowId}`;
  return apiRequestWithAuth<Category[]>(`/categories${query}`);
}

export async function createCategory(body: {
  moneyFlowId: string;
  name: string;
  type: CategoryType;
  icon?: string;
}): Promise<Category> {
  return apiRequestWithAuth<Category>('/categories', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function deleteCategory(categoryId: string): Promise<void> {
  return apiRequestWithAuth<void>(`/categories/${categoryId}`, { method: 'DELETE' });
}
