// Centralized API Client for Gather Full-Stack Platform

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== 'undefined' ? '/api' : `http://localhost:${process.env.PORT || 3000}/api`);

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  statusCode?: number;
  errors?: any[];
}

export class ApiClient {
  private static getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('gather_access_token');
  }

  private static getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('gather_refresh_token');
  }

  public static setTokens(accessToken: string, refreshToken?: string) {
    if (typeof window === 'undefined') return;
    localStorage.setItem('gather_access_token', accessToken);
    if (refreshToken) {
      localStorage.setItem('gather_refresh_token', refreshToken);
    }
  }

  public static clearTokens() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('gather_access_token');
    localStorage.removeItem('gather_refresh_token');
  }

  public static async request<T = any>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    // Normalise endpoint
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${API_BASE_URL}${cleanEndpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    const token = this.getAccessToken();
    if (token && !headers['Authorization']) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    try {
      let response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      // Handle 401 Unauthorized with automatic refresh token rotation
      if (response.status === 401 && this.getRefreshToken()) {
        const refreshed = await this.tryRefreshToken();
        if (refreshed) {
          headers['Authorization'] = `Bearer ${this.getAccessToken()}`;
          response = await fetch(url, {
            ...options,
            headers,
          });
        }
      }

      const json = await response.json().catch(() => null);

      if (!response.ok) {
        return {
          success: false,
          statusCode: response.status,
          message: json?.message || json?.error || 'Request failed',
          errors: json?.errors,
        };
      }

      // If NestJS TransformInterceptor returned { success: true, data: ..., message: ... }
      if (json && typeof json === 'object' && 'success' in json && 'data' in json) {
        return json as ApiResponse<T>;
      }

      return {
        success: true,
        data: json as T,
      };
    } catch (error: any) {
      // If NestJS backend is temporarily offline or connection refused, fallback smoothly
      console.warn(`[Gather API Client] Fetch to ${url} encountered network issue: ${error.message}.`);
      return {
        success: false,
        statusCode: 0,
        message: error.message || 'Network connection failed',
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private static async tryRefreshToken(): Promise<boolean> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return false;

    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) {
        this.clearTokens();
        return false;
      }

      const data = await res.json();
      if (data?.data?.tokens?.accessToken) {
        this.setTokens(data.data.tokens.accessToken, data.data.tokens.refreshToken);
        return true;
      }
      return false;
    } catch {
      this.clearTokens();
      return false;
    }
  }

  public static get<T = any>(endpoint: string, headers?: Record<string, string>) {
    return this.request<T>(endpoint, { method: 'GET', headers });
  }

  public static post<T = any>(endpoint: string, body?: any, headers?: Record<string, string>) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      headers,
    });
  }

  public static patch<T = any>(endpoint: string, body?: any, headers?: Record<string, string>) {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
      headers,
    });
  }

  public static delete<T = any>(endpoint: string, headers?: Record<string, string>) {
    return this.request<T>(endpoint, { method: 'DELETE', headers });
  }
}
