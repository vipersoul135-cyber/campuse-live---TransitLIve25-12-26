import Constants from 'expo-constants';

/**
 * Resolve the backend URL.
 * Priority: EXPO_PUBLIC_API_URL env var > app.json extra.apiUrl > auto-detected
 * Expo Go LAN host > localhost (web / emulator).
 * In Expo Go, Constants.expoConfig.hostUri is like "192.168.1.10:19000", so
 * the phone can reach the backend running on the same Wi-Fi network.
 */
function detectedHost() {
  try {
    const uri =
      (Constants.expoConfig && Constants.expoConfig.hostUri) ||
      (Constants.manifest2 && Constants.manifest2.extra && Constants.manifest2.extra.expoGo && Constants.manifest2.extra.expoGo.debuggerHost) ||
      '';
    const host = String(uri).split(':')[0];
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return host;
  } catch (e) {
    // ignore
  }
  return null;
}

const envUrl = process.env.EXPO_PUBLIC_API_URL;
const extraUrl = Constants.expoConfig && Constants.expoConfig.extra ? Constants.expoConfig.extra.apiUrl : null;
const backendPort = Number(process.env.EXPO_PUBLIC_API_PORT) || 4000;
const host = detectedHost();
const fallback = host ? `http://${host}:${backendPort}` : `http://localhost:${backendPort}`;

export const API_BASE_URL = String(envUrl || extraUrl || fallback).replace(/\/+$/, '');

let authToken = null;

export function setAuthToken(token) {
  authToken = token || null;
}

export function getAuthToken() {
  return authToken;
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, auth = false, timeout = 10000 } = options;
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && authToken) headers.Authorization = `Bearer ${authToken}`;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeout) : null;

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller ? controller.signal : undefined,
    });
    const text = await response.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch (e) {
      data = {};
    }
    if (!response.ok) {
      const error = new Error(data.error || `Server error (${response.status})`);
      error.status = response.status;
      throw error;
    }
    return data;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
