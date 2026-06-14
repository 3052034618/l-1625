import { message } from 'antd';

interface RequestOptions extends RequestInit {
  params?: Record<string, any>;
  showLoading?: boolean;
  showError?: boolean;
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const TOKEN_KEY = 'birthday_auth_token';

const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

const handleResponse = async (response: Response): Promise<any> => {
  if (response.status === 401) {
    removeToken();
    window.location.href = '/login';
    message.error('登录已过期，请重新登录');
    throw new Error('Unauthorized');
  }

  if (response.status === 403) {
    message.error('您没有权限执行此操作');
    throw new Error('Forbidden');
  }

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    const data = await response.json();
    if (data.code !== 200 && data.code !== 0) {
      message.error(data.message || '请求失败');
      throw new Error(data.message || 'Request failed');
    }
    return data.data;
  }

  return response;
};

const request = async (url: string, options: RequestOptions = {}): Promise<any> => {
  const { params, showError = true, ...restOptions } = options;

  let fullUrl = `${BASE_URL}${url}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      fullUrl += `?${queryString}`;
    }
  }

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...restOptions.headers,
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...restOptions,
    headers,
  };

  try {
    const response = await fetch(fullUrl, config);
    return await handleResponse(response);
  } catch (error) {
    if (showError && error instanceof Error && error.message !== 'Unauthorized' && error.message !== 'Forbidden') {
      message.error(error.message || '网络请求失败');
    }
    throw error;
  }
};

const http = {
  get: <T = any>(url: string, options?: RequestOptions): Promise<T> => {
    return request(url, { ...options, method: 'GET' });
  },

  post: <T = any>(url: string, data?: any, options?: RequestOptions): Promise<T> => {
    return request(url, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  put: <T = any>(url: string, data?: any, options?: RequestOptions): Promise<T> => {
    return request(url, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  patch: <T = any>(url: string, data?: any, options?: RequestOptions): Promise<T> => {
    return request(url, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  delete: <T = any>(url: string, options?: RequestOptions): Promise<T> => {
    return request(url, { ...options, method: 'DELETE' });
  },

  upload: <T = any>(url: string, file: File, options?: RequestOptions): Promise<T> => {
    const formData = new FormData();
    formData.append('file', file);
    return request(url, {
      ...options,
      method: 'POST',
      headers: {},
      body: formData,
    });
  },
};

export { http, getToken, setToken, removeToken };
export default http;
