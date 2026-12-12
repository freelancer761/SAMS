/*
 * SAMS · Nhóm 8 · Mẫu cấu hình HTTP và mã sân bay
 * Kiến trúc và công nghệ — Nguyễn Anh Trường
 */
/**
 * Client HTTP chuẩn hóa toàn hệ thống (Coding Convention Mục 9.3)
 * Tự động gắn Bearer Token JWT và X-Airport-Id phục vụ Row-Level Security
 */

export interface SAMSRequestConfig {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  params?: Record<string, unknown>;
  data?: unknown;
  headers?: Record<string, string>;
}

class SAMSHttpClient {
  private baseUrl = '/api/v1';

  private getAirportId(): string {
    return localStorage.getItem('sams_airport_id') || 'HAN';
  }

  private getAuthToken(): string {
    return localStorage.getItem('sams_jwt_token') || '';
  }

  async request<T>(config: SAMSRequestConfig): Promise<T> {
    const fullUrl = config.url.startsWith('http') ? config.url : `${this.baseUrl}${config.url}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(this.getAuthToken()?{'Authorization': `Bearer ${this.getAuthToken()}`} : {}),
      'X-Airport-Id': this.getAirportId(),
      ...config.headers
    };

    // If query params exist
    let finalUrl = fullUrl;
    if (config.params) {
      const searchParams = new URLSearchParams();
      Object.entries(config.params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          searchParams.append(k, String(v));
        }
      });
      const queryStr = searchParams.toString();
      if (queryStr) {
        finalUrl += (finalUrl.includes('?') ? '&' : '?') + queryStr;
      }
    }

    try {
      const response = await fetch(finalUrl, {
        method: config.method || 'GET',
        headers,
        body: config.data ? JSON.stringify(config.data) : undefined
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = {
            code: response.status,
            errorCode: 'HTTP_ERROR',
            message: `Lỗi kết nối máy chủ (${response.status} ${response.statusText})`,
            timestamp: new Date().toISOString(),
            path: config.url
          };
        }
        throw errorData;
      }

      if (response.status === 204) {
        return {} as T;
      }

      return await response.json();
    } catch (err) {
      console.warn(`[SAMS HTTP] Request to ${config.url} failed:`, err);
      throw err;
    }
  }

  get<T>(url: string, params?: Record<string, unknown>) {
    return this.request<T>({ url, method: 'GET', params });
  }

  post<T>(url: string, data?: unknown) {
    return this.request<T>({ url, method: 'POST', data });
  }

  put<T>(url: string, data?: unknown) {
    return this.request<T>({ url, method: 'PUT', data });
  }

  patch<T>(url: string, data?: unknown) {
    return this.request<T>({ url, method: 'PATCH', data });
  }

  delete<T>(url: string, params?: Record<string, unknown>) {
    return this.request<T>({ url, method: 'DELETE', params });
  }
}

export const samsHttp = new SAMSHttpClient();
