import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'money_flow_access_token';
const REFRESH_KEY = 'money_flow_refresh_token';
const USER_KEY = 'money_flow_user';

// In-memory fallback for web or when SecureStore is unavailable
let memory: Record<string, string> = {};

async function getItem(key: string): Promise<string | null> {
  try {
    const value = await SecureStore.getItemAsync(key);
    if (value != null) return value;
    return memory[key] ?? null;
  } catch {
    return memory[key] ?? null;
  }
}

async function setItem(key: string, value: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(key, value);
  } catch {
    memory[key] = value;
  }
}

async function removeItem(key: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    delete memory[key];
  }
  delete memory[key];
}

export async function getStoredToken(): Promise<string | null> {
  return getItem(TOKEN_KEY);
}

export async function getStoredRefreshToken(): Promise<string | null> {
  return getItem(REFRESH_KEY);
}

export async function setStoredAuth(
  accessToken: string,
  refreshToken: string,
  userJson: string
): Promise<void> {
  await setItem(TOKEN_KEY, accessToken);
  await setItem(REFRESH_KEY, refreshToken);
  await setItem(USER_KEY, userJson);
}

export async function clearStoredAuth(): Promise<void> {
  await removeItem(TOKEN_KEY);
  await removeItem(REFRESH_KEY);
  await removeItem(USER_KEY);
}

export async function getStoredUser(): Promise<{ id: string; email: string; name?: string } | null> {
  const raw = await getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as { id: string; email: string; name?: string };
  } catch {
    return null;
  }
}
