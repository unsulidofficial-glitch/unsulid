const SERVER_API_URL =
  process.env.INTERNAL_BACKEND_URL?.replace(/\/$/, '') ||
  process.env.BACKEND_URL?.replace(/\/$/, '') ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://localhost:3000';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

async function request<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  // In the browser, use same-origin /api/* (proxied via Next.js rewrites) so HTTP-only cookies work as first-party cookies
  const url =
    typeof window !== 'undefined'
      ? `/api${normalizedPath}`
      : `${SERVER_API_URL}/api${normalizedPath}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (typeof window !== 'undefined') {
    if (normalizedPath.startsWith('/admin')) {
      const adminToken = localStorage.getItem('unsulid_admin_token');
      if (adminToken && !headers['Authorization']) {
        headers['Authorization'] = `Bearer ${adminToken}`;
        headers['x-admin-token'] = adminToken;
      }
    } else {
      // Attach double-submit CSRF token for mutating customer requests
      const method = (options.method || 'GET').toUpperCase();
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        const csrfToken = getCookie('unsulid_csrf');
        if (csrfToken) {
          headers['x-csrf-token'] = csrfToken;
        }
      }
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include', // sends HTTP-only session cookies
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg =
      data?.message ||
      (Array.isArray(data?.messages) ? data.messages.join(', ') : 'Request failed');
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  auth: {
    config: () => request('/auth/config'),
    getGoogleSignInUrl: (redirect?: string) => {
      const target = redirect || '/account';
      return `/api/auth/google?redirect=${encodeURIComponent(target)}`;
    },
    verifyGoogleToken: (idToken: string) =>
      request('/auth/google/token', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      }),
    me: () => request('/auth/me'),
    updateProfile: (data: {
      name?: string;
      phone?: string;
      address?: string;
      city?: string;
      state?: string;
      pinCode?: string;
    }) =>
      request('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    logout: async () => {
      try {
        await request('/auth/logout', {
          method: 'POST',
        });
      } finally {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('unsulid_session');
        }
      }
      return { success: true };
    },
  },

  addresses: {
    list: () => request('/addresses'),
    create: (data: any) =>
      request('/addresses', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: any) =>
      request(`/addresses/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request(`/addresses/${id}`, {
        method: 'DELETE',
      }),
    setDefault: (id: string) =>
      request(`/addresses/${id}/default`, {
        method: 'PUT',
      }),
  },

  products: {
    list: () => request('/products'),
    getBySlug: (slug: string) => request(`/products/${slug}`),
  },

  cart: {
    get: (sessionToken?: string) =>
      request('/cart', {
        headers: sessionToken ? { 'x-session-token': sessionToken } : {},
      }),
    calculate: (data: {
      items: { productId: string; quantity: number }[];
      paymentMethod?: 'PREPAID' | 'COD';
      couponCode?: string;
      pinCode?: string;
    }) =>
      request('/cart/calculate', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    merge: (items: { productId: string; quantity: number }[]) =>
      request('/cart/merge', {
        method: 'POST',
        body: JSON.stringify({ items }),
      }),
  },

  coupons: {
    apply: (code: string, subtotal: number) =>
      request('/coupons/apply', {
        method: 'POST',
        body: JSON.stringify({ code, subtotal }),
      }),
  },

  orders: {
    create: (data: any) =>
      request('/orders', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    myOrders: () => request('/orders'),
    get: (id: string) => request(`/orders/${id}`),
    cancel: (id: string, reason: string) =>
      request(`/orders/${id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }),
    abandon: (id: string) =>
      request(`/orders/${id}/abandon`, {
        method: 'POST',
      }),
    tracking: (id: string) => request(`/orders/${id}/tracking`),
  },

  payments: {
    config: () => request('/payments/config'),
    verifyRazorpay: (data: {
      orderId: string;
      razorpayPaymentId: string;
      razorpayOrderId: string;
      razorpaySignature: string;
    }) =>
      request('/payments/razorpay/verify', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },

  settings: {
    getPublic: () => request('/settings/public'),
  },

  admin: {
    login: async (credentials: { email: string; password: string }) => {
      const res = await request('/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      if (res?.token && typeof window !== 'undefined') {
        localStorage.setItem('unsulid_admin_token', res.token);
        document.cookie = `unsulid_admin_token=${res.token}; path=/; max-age=31536000; SameSite=Lax`;
        try {
          (window as any).AndroidBridge?.onAdminToken?.(res.token);
        } catch {}
      }
      return res;
    },
    me: () => request('/admin/auth/me'),
    logout: async () => {
      try {
        await request('/admin/auth/logout', {
          method: 'POST',
        });
      } finally {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('unsulid_admin_token');
          document.cookie = 'unsulid_admin_token=; path=/; max-age=0; SameSite=Lax';
          try {
            (window as any).AndroidBridge?.onAdminLogout?.();
          } catch {}
        }
      }
      return { success: true };
    },
    getStats: () => request('/admin/dashboard/stats'),
    getProducts: () => request('/admin/products'),
    createProduct: (data: any) =>
      request('/admin/products', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updatePrice: (slugOrId: string, data: any) =>
      request(`/admin/products/${slugOrId}/price`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    deleteProduct: (slugOrId: string) =>
      request(`/admin/products/${slugOrId}`, {
        method: 'DELETE',
      }),
    getCoupons: () => request('/admin/coupons'),
    createCoupon: (data: any) =>
      request('/admin/coupons', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    toggleCoupon: (id: string) =>
      request(`/admin/coupons/${id}/toggle`, {
        method: 'PUT',
      }),
    deleteCoupon: (id: string) =>
      request(`/admin/coupons/${id}`, {
        method: 'DELETE',
      }),
    updateShipping: (data: any) =>
      request('/admin/settings/shipping', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    updateCod: (data: any) =>
      request('/admin/settings/cod', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    updatePayments: (data: any) =>
      request('/admin/settings/payments', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    updateStorefront: (data: any) =>
      request('/admin/settings/storefront', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    getCustomers: (search?: string) =>
      request(`/admin/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    toggleBlockCustomer: (id: string) =>
      request(`/admin/customers/${id}/toggle-block`, {
        method: 'PUT',
      }),
    getOrders: (params: { status?: string; paymentMethod?: string; search?: string } = {}) => {
      const q = new URLSearchParams();
      if (params.status) q.set('status', params.status);
      if (params.paymentMethod) q.set('paymentMethod', params.paymentMethod);
      if (params.search) q.set('search', params.search);
      const queryStr = q.toString() ? `?${q.toString()}` : '';
      return request(`/admin/orders${queryStr}`);
    },
    updateOrderStatus: (id: string, data: any) =>
      request(`/admin/orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    pinOrder: (id: string) =>
      request(`/admin/orders/${id}/pin`, {
        method: 'PUT',
      }),
    deleteCancelledOrder: (id: string) =>
      request(`/admin/orders/${id}`, {
        method: 'DELETE',
      }),
    registerDevice: (data: {
      deviceId?: string;
      deviceName?: string;
      platform?: string;
      appVersion?: string;
    }) =>
      request('/admin/auth/device', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    getDevices: () => request('/admin/auth/devices'),
    getAuditLogs: () => request('/admin/audit-logs'),
    acknowledgeStockAlert: (productId: string) =>
      request(`/admin/stock-alerts/${productId}/acknowledge`, {
        method: 'POST',
      }),
    getLiveAnalytics: () => request('/admin/analytics/live'),
  },
  analytics: {
    heartbeat: (data: {
      sessionId: string;
      page: string;
      referrer?: string;
      utmSource?: string;
      deviceType?: string;
      cartCount?: number;
      cartTotal?: number;
    }) =>
      request('/analytics/heartbeat', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
};
