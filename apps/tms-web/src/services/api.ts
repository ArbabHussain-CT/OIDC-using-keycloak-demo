import keycloak from './keycloak';
import { isUserAuthorizedForTenant, getUserWorkspaces } from '@corporate-sso/shared-types';

export interface Ticket {
  id: string;
  title: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  requester: string;
  requesterId?: string;
  assignedTo: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ApiActivityEntry {
  id: string;
  timestamp: string;
  method: string;
  url: string;
  status: number;
  hasAuthHeader: boolean;
  tokenExcerpt?: string;
  requestBody?: unknown;
  responseBody?: unknown;
  durationMs: number;
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const TMS_API_URL = 'http://localhost:6012';
const activityLog: ApiActivityEntry[] = [];
type ActivityListener = (logs: ApiActivityEntry[]) => void;
const listeners: Set<ActivityListener> = new Set();

export function subscribeToApiActivity(listener: ActivityListener): () => void {
  listeners.add(listener);
  listener([...activityLog]);
  return () => {
    listeners.delete(listener);
  };
}

export function getApiActivityLog(): ApiActivityEntry[] {
  return [...activityLog];
}

export function clearApiActivityLog(): void {
  activityLog.length = 0;
  listeners.forEach((l) => l([]));
}

function notifyActivity(entry: ApiActivityEntry) {
  activityLog.unshift(entry);
  if (activityLog.length > 30) {
    activityLog.pop();
  }
  listeners.forEach((l) => l([...activityLog]));
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const startTime = Date.now();
  const url = `${TMS_API_URL}${endpoint}`;
  const method = options.method || 'GET';

  let activeTenant = typeof window !== 'undefined' ? localStorage.getItem('sso_active_tenant') || '' : '';
  const currentUsername = (keycloak.tokenParsed as Record<string, unknown> | undefined)?.preferred_username as string | undefined;

  let customTenantIds: string[] = [];
  if (currentUsername && typeof window !== 'undefined') {
    const userKey = currentUsername.toLowerCase().trim();
    const customRaw = localStorage.getItem(`sso_custom_workspaces_${userKey}`);
    const customWorkspaces = customRaw ? JSON.parse(customRaw) : [];
    customTenantIds = customWorkspaces.map((w: any) => w.tenantId);
    if (!isUserAuthorizedForTenant(currentUsername, activeTenant, customWorkspaces)) {
      const workspaces = getUserWorkspaces(currentUsername, customWorkspaces);
      if (workspaces.length > 0) {
        activeTenant = workspaces[0].tenantId;
        localStorage.setItem('sso_active_tenant', activeTenant);
      }
    }
  }

  if (!activeTenant) activeTenant = 'org_beta_202';

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Tenant-ID': activeTenant,
    ...(customTenantIds.length > 0 ? { 'X-User-Workspaces': customTenantIds.join(',') } : {}),
    ...(options.headers as Record<string, string> || {}),
  };

  let tokenExcerpt: string | undefined;
  let hasAuthHeader = false;

  // Proactively check / refresh token if keycloak is initialized and authenticated
  if (keycloak.authenticated && keycloak.token) {
    try {
      await keycloak.updateToken(10);
    } catch (e) {
      console.warn('[TMS API Client] Token update before request failed:', e);
    }

    if (keycloak.token) {
      headers['Authorization'] = `Bearer ${keycloak.token}`;
      hasAuthHeader = true;
      tokenExcerpt = `Bearer ${keycloak.token.substring(0, 16)}...${keycloak.token.substring(keycloak.token.length - 8)}`;
    }
  }

  let responseBody: unknown;
  let status = 0;

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    status = res.status;
    const text = await res.text();

    try {
      responseBody = text ? JSON.parse(text) : null;
    } catch {
      responseBody = text;
    }

    const entry: ApiActivityEntry = {
      id: `req-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toLocaleTimeString(),
      method,
      url,
      status,
      hasAuthHeader,
      tokenExcerpt,
      requestBody: options.body ? JSON.parse(options.body as string) : undefined,
      responseBody,
      durationMs: Date.now() - startTime,
    };
    notifyActivity(entry);

    if (!res.ok) {
      const message = (responseBody && typeof responseBody === 'object' && 'message' in responseBody)
        ? (responseBody as { message: string }).message
        : `HTTP error ${res.status}`;
      throw new ApiError(res.status, message, responseBody);
    }

    return responseBody as T;
  } catch (err: unknown) {
    if (status === 0) {
      const entry: ApiActivityEntry = {
        id: `req-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: new Date().toLocaleTimeString(),
        method,
        url,
        status: 0,
        hasAuthHeader,
        tokenExcerpt,
        requestBody: options.body ? JSON.parse(options.body as string) : undefined,
        responseBody: { error: 'NetworkError', message: 'Failed to connect to TMS API on port 6012' },
        durationMs: Date.now() - startTime,
      };
      notifyActivity(entry);
    }
    throw err;
  }
}

export async function fetchHealth(): Promise<{ status: string; app: string; port: number; timestamp: string }> {
  return request('/health');
}

export async function fetchTickets(): Promise<Ticket[]> {
  const res = await request<{ tickets: Ticket[] }>('/api/tickets');
  return res.tickets;
}

export async function createTicket(data: { title: string; category?: string; priority?: string }): Promise<Ticket> {
  const res = await request<{ message: string; ticket: Ticket }>('/api/tickets', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res.ticket;
}

export async function dispatchTicket(id: string, data: { status?: string; priority?: string; assignedTo?: string }): Promise<Ticket> {
  const res = await request<{ message: string; ticket: Ticket }>(`/api/tickets/${id}/dispatch`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  return res.ticket;
}

export async function fetchMe(): Promise<{ authenticated: boolean; user: unknown }> {
  return request('/api/me');
}
