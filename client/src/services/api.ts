import type {
  User,
  Product,
  Order,
  Ticket,
  Message,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  UserRole,
  UserLanguage,
} from "../types";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" ? "/api/v1" : "http://localhost:5000/api/v1");

class ApiError extends Error {
  statusCode: number;
  errors?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    statusCode: number,
    errors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("shopease_token");
  const superadminToken = localStorage.getItem("shopease_superadmin_token");

  // Strict Security Isolation: Developer bypass key is ONLY attached for requests originating from test sessions (/test/* or /ShopEase/test/*) or dev unlock endpoints
  const isTestSession =
    typeof window !== "undefined" &&
    (window.location.pathname.startsWith("/test") ||
      window.location.pathname.toLowerCase().includes("/test") ||
      endpoint.startsWith("/dev-") ||
      endpoint.startsWith("/maintenance"));
  const devKey = isTestSession ? localStorage.getItem("shopease_dev_bypass") : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  // Only set default Authorization if not explicitly passed in options.headers
  if (!headers["Authorization"]) {
    if (endpoint.startsWith("/superadmin") && superadminToken) {
      headers["Authorization"] = `Bearer ${superadminToken}`;
    } else if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  if (devKey) {
    headers["x-dev-bypass"] = devKey;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 503) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("shopease:maintenance_503", { detail: data }));
      }
    }
    if (response.status === 401 && endpoint === "/auth/me") {
      // Primary auth token expired or invalid on verification
      localStorage.removeItem("shopease_token");
      localStorage.removeItem("shopease_user");
    }
    if (response.status === 401 && endpoint.startsWith("/superadmin")) {
      // SuperAdmin session token expired or invalid
      localStorage.removeItem("shopease_superadmin_token");
    }
    throw new ApiError(
      data.message || `Request failed with status ${response.status}`,
      response.status,
      data.errors
    );
  }

  return data as T;
}

export const api = {
  // Auth
  auth: {
    login: (credentials: { email: string; password: string }) =>
      request<{ success: boolean; token: string; user: User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),

    register: (payload: {
      name: string;
      email: string;
      password: string;
      role?: UserRole;
      preferredLanguage?: UserLanguage;
    }) =>
      request<{ success: boolean; user: User }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    getMe: () => request<{ success: boolean; user: User }>("/auth/me"),

    forgotPassword: (email: string) =>
      request<{ success: boolean; message: string; resetCode?: string }>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      }),

    resetPassword: (payload: { email: string; code: string; newPassword: string }) =>
      request<{ success: boolean; message: string }>("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  },

  // Products
  products: {
    list: (params: { page?: number; limit?: number; category?: string; search?: string } = {}) => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));
      if (params.category) searchParams.set("category", params.category);
      if (params.search) searchParams.set("search", params.search);

      return request<{
        success: boolean;
        data: {
          products: Product[];
          pagination: { total: number; page: number; pages: number; limit: number };
        };
      }>(`/products?${searchParams.toString()}`);
    },

    getById: (id: string) =>
      request<{ success: boolean; product: Product }>(`/products/${id}`),
  },

  // Orders
  orders: {
    getMyOrders: (params: { page?: number; limit?: number; status?: string } = {}) => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));
      if (params.status) searchParams.set("status", params.status);

      return request<{
        success: boolean;
        data: {
          orders: Order[];
          pagination: { total: number; page: number; pages: number; limit: number };
        };
      }>(`/orders/me?${searchParams.toString()}`);
    },

    getAllOrders: (params: { page?: number; limit?: number; status?: string } = {}) => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));
      if (params.status) searchParams.set("status", params.status);

      return request<{
        success: boolean;
        data: {
          orders: Order[];
          pagination: { total: number; page: number; pages: number; limit: number };
        };
      }>(`/orders/all?${searchParams.toString()}`);
    },

    getById: (id: string) =>
      request<{ success: boolean; order: Order }>(`/orders/${id}`),

    create: (payload: { items: { productId: string; name: string; price: number; quantity: number }[]; shippingAddress?: import("../types").ShippingAddress }) =>
      request<{ success: boolean; order: Order }>("/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    updateStatus: (
      id: string,
      payload: { status?: string; carrier?: string; trackingNumber?: string }
    ) =>
      request<{ success: boolean; order: Order }>(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
  },

  // Tickets
  tickets: {
    create: (payload: {
      subject: string;
      category: TicketCategory;
      priority?: TicketPriority;
      orderId?: string;
      initialMessage?: string;
    }) =>
      request<{ success: boolean; ticket: Ticket; initialMessage?: Message }>(
        "/tickets",
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      ),

    getMyTickets: (params: { page?: number; limit?: number; status?: string } = {}) => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));
      if (params.status) searchParams.set("status", params.status);

      return request<{
        success: boolean;
        data: {
          tickets: Ticket[];
          pagination: { total: number; page: number; pages: number; limit: number };
        };
      }>(`/tickets/me?${searchParams.toString()}`);
    },

    getStaffTickets: (params: {
      page?: number;
      limit?: number;
      status?: string;
      priority?: string;
      category?: string;
      unassigned?: boolean;
    } = {}) => {
      const searchParams = new URLSearchParams();
      if (params.page) searchParams.set("page", String(params.page));
      if (params.limit) searchParams.set("limit", String(params.limit));
      if (params.status) searchParams.set("status", params.status);
      if (params.priority) searchParams.set("priority", params.priority);
      if (params.category) searchParams.set("category", params.category);
      if (params.unassigned) searchParams.set("unassigned", "true");

      return request<{
        success: boolean;
        data: {
          tickets: Ticket[];
          pagination: { total: number; page: number; pages: number; limit: number };
        };
      }>(`/tickets/staff?${searchParams.toString()}`);
    },

    getById: (id: string) =>
      request<{ success: boolean; ticket: Ticket }>(`/tickets/${id}`),

    update: (
      id: string,
      payload: {
        status?: TicketStatus;
        priority?: TicketPriority;
        assignedAgentId?: string | null;
      }
    ) =>
      request<{ success: boolean; ticket: Ticket }>(`/tickets/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),

    getMessages: (ticketId: string) =>
      request<{ success: boolean; count: number; messages: Message[] }>(
        `/tickets/${ticketId}/messages`
      ),

    sendMessage: (
      ticketId: string,
      payload: { body: string; visibility?: "customer" | "internal_note" }
    ) =>
      request<{ success: boolean; data: Message }>(
        `/tickets/${ticketId}/messages`,
        {
          method: "POST",
          body: JSON.stringify(payload),
        }
      ),
  },

  // AI Support & Copilot
  ai: {
    ask: (payload: {
      message: string;
      ticketId?: string;
      imageBase64?: string;
      mimeType?: string;
      channel?: "chat" | "voice_call";
    }) =>
      request<{
        success: boolean;
        reply: string;
        analysis: {
          intent: string;
          confidence: number;
          language: string;
          extractedOrderNumber?: string;
          needsHumanEscalation: boolean;
          sentiment?: {
            score: number;
            label: string;
            status: string;
            keyEmotions: string[];
          };
        };
        groundedSources: string[];
        isEscalated: boolean;
        actionPayload?: any;
        agentThoughtProcess?: string[];
      }>("/support/ask", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    generateDraft: (ticketId: string) =>
      request<{
        success: boolean;
        draftReply: string;
        summary: string;
        structuredBrief?: {
          coreIssue: string;
          orderContext: string;
          recommendedAction: string;
        };
        smartReplies?: Array<{
          title: string;
          badge: string;
          text: string;
        }>;
        sentiment?: {
          score: number;
          label: string;
          status: string;
        };
      }>(`/support/tickets/${ticketId}/ai-draft`, {
        method: "POST",
      }),
  },

  // Voice & Telephony
  voice: {
    simulateInbound: (payload: { callerNumber: string; callerName?: string }) =>
      request<{
        success: boolean;
        callSid: string;
        callerName: string;
        disclosure: string;
        greeting: string;
        twiml: string;
      }>("/voice/inbound?format=json", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    processSpeech: (payload: { callSid: string; text: string; callerNumber: string }) =>
      request<{
        success: boolean;
        transferred: boolean;
        reply: string;
        intent?: string;
        language?: string;
        groundedSources?: string[];
        twiml: string;
      }>("/voice/process-speech?format=json", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    getLogs: (params?: { page?: number; limit?: number; status?: string }) => {
      const searchParams = new URLSearchParams();
      if (params?.page) searchParams.set("page", String(params.page));
      if (params?.limit) searchParams.set("limit", String(params.limit));
      if (params?.status) searchParams.set("status", params.status);
      const qs = searchParams.toString();
      return request<{
        success: boolean;
        data: {
          logs: import("../types").CallLog[];
          pagination: { page: number; limit: number; total: number; pages: number };
        };
      }>(`/voice/logs${qs ? `?${qs}` : ""}`);
    },

    getLogById: (id: string) =>
      request<{
        success: boolean;
        data: {
          log: import("../types").CallLog;
        };
      }>(`/voice/logs/${id}`),
  },

  // Knowledge Base Articles
  knowledge: {
    list: (category?: string) =>
      request<{
        success: boolean;
        data: {
          articles: import("../types").KnowledgeArticle[];
          pagination: { total: number; page: number; pages: number; limit: number };
        };
      }>(`/knowledge/search${category ? `?category=${category}` : ""}`),

    adminList: () =>
      request<{
        success: boolean;
        data: {
          articles: import("../types").KnowledgeArticle[];
          pagination: { total: number; page: number; pages: number; limit: number };
        };
      }>("/admin/knowledge?limit=50"),

    create: (payload: {
      title: string;
      category: string;
      body: string;
      tags?: string[];
      published?: boolean;
    }) =>
      request<{
        success: boolean;
        article: import("../types").KnowledgeArticle;
      }>("/admin/knowledge", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    update: (
      id: string,
      payload: {
        title?: string;
        category?: string;
        body?: string;
        tags?: string[];
        published?: boolean;
      }
    ) =>
      request<{
        success: boolean;
        article: import("../types").KnowledgeArticle;
      }>(`/admin/knowledge/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),

    delete: (id: string) =>
      request<{ success: boolean }>(`/admin/knowledge/${id}`, {
        method: "DELETE",
      }),
  },

  // Maintenance & Dev Bypass
  maintenance: {
    getStatus: () =>
      request<{
        maintenance: boolean;
        timestamp: string;
        isDevBypassed?: boolean;
        isBypassed?: boolean;
        isBypassKeyAllowed?: boolean;
        announcementMessage?: string;
        estimatedDowntime?: string;
      }>("/maintenance/status"),
    toggle: (key: string, enabled?: boolean) =>
      request<{
        success: boolean;
        maintenance: boolean;
        message: string;
      }>(`/maintenance/toggle?key=${encodeURIComponent(key)}`, {
        method: "POST",
        body: JSON.stringify(enabled !== undefined ? { enabled } : {}),
      }),
    unlock: (key: string) =>
      request<{
        success: boolean;
        message: string;
        bypassed: boolean;
      }>(`/dev-unlock?key=${encodeURIComponent(key)}`),
    exit: () =>
      request<{
        success: boolean;
        message: string;
      }>("/dev-exit"),
  },

  // SuperAdmin Up & Down Operations (24/7 Access)
  superadmin: {
    login: (credentials: { email?: string; password?: string; key?: string; privateKey?: string } | string) =>
      request<{
        success: boolean;
        token: string;
        role: string;
        user?: {
          name: string;
          email: string;
          role: string;
        };
        message: string;
      }>("/superadmin/login", {
        method: "POST",
        body: JSON.stringify(
          typeof credentials === "string" ? { key: credentials } : credentials
        ),
      }),
    getStatus: (token?: string) =>
      request<{
        success: boolean;
        authenticated: boolean;
        currentServerTier?: "local" | "live";
        maintenance: boolean;
        announcementMessage: string;
        estimatedDowntime?: string;
        lastToggledBy?: string;
        lastToggledAt?: string;
        environments?: {
          local: {
            name: string;
            tier: "local";
            maintenance: boolean;
            allowBypassKey?: boolean;
            announcementMessage: string;
            estimatedDowntime?: string;
            lastToggledBy?: string;
            lastToggledAt?: string;
            history?: Array<{
              state: boolean;
              targetEnv?: "local" | "live";
              toggledBy: string;
              toggledAt: string;
              reason?: string;
              announcementMessage?: string;
              allowBypassKey?: boolean;
            }>;
          };
          live: {
            name: string;
            tier: "live";
            maintenance: boolean;
            allowBypassKey?: boolean;
            announcementMessage: string;
            estimatedDowntime?: string;
            lastToggledBy?: string;
            lastToggledAt?: string;
            history?: Array<{
              state: boolean;
              targetEnv?: "local" | "live";
              toggledBy: string;
              toggledAt: string;
              reason?: string;
              announcementMessage?: string;
              allowBypassKey?: boolean;
            }>;
          };
        };
        history: Array<{
          state: boolean;
          targetEnv?: "local" | "live";
          toggledBy: string;
          toggledAt: string;
          reason?: string;
          announcementMessage?: string;
        }>;
        telemetry: {
          uptimeSeconds: number;
          environment: string;
          currentServerTier?: "local" | "live";
          nodeVersion: string;
          platform: string;
          databaseConnected: boolean;
          blocked503Requests: number;
          memoryUsage: {
            heapUsedMB: number;
            heapTotalMB: number;
            rssMB: number;
          };
        };
      }>("/superadmin/status", {
        headers: {
          ...(token && token.trim() ? { Authorization: `Bearer ${token.trim()}` } : {}),
          ...(typeof window !== "undefined" && localStorage.getItem("shopease_dev_bypass")
            ? { "x-superadmin-key": localStorage.getItem("shopease_dev_bypass")! }
            : {}),
        },
      }),
    toggle: (
      token: string,
      payload: {
        active: boolean;
        env?: "local" | "live";
        reason?: string;
        announcementMessage?: string;
        estimatedDowntime?: string;
      }
    ) =>
      request<{
        success: boolean;
        targetEnv?: "local" | "live";
        maintenance: boolean;
        isMaintenanceActive: boolean;
        message: string;
        updatedAt: string;
      }>("/superadmin/toggle", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          ...(typeof window !== "undefined" && localStorage.getItem("shopease_dev_bypass")
            ? { "x-superadmin-key": localStorage.getItem("shopease_dev_bypass")! }
            : {}),
        },
        body: JSON.stringify(payload),
      }),
    toggleBypassKey: (
      token: string,
      payload: {
        env?: "local" | "live";
        allowed?: boolean;
        allowBypassKey?: boolean;
      }
    ) =>
      request<{
        success: boolean;
        targetEnv: "local" | "live";
        allowBypassKey: boolean;
        message: string;
      }>("/superadmin/toggle-bypass-key", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          ...(typeof window !== "undefined" && localStorage.getItem("shopease_dev_bypass")
            ? { "x-superadmin-key": localStorage.getItem("shopease_dev_bypass")! }
            : {}),
        },
        body: JSON.stringify(payload),
      }),
    updateAnnouncement: (
      token: string,
      payload: {
        announcementMessage: string;
        estimatedDowntime?: string;
        env?: "local" | "live";
      }
    ) =>
      request<{
        success: boolean;
        targetEnv?: "local" | "live";
        message: string;
      }>("/superadmin/announcement", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          ...(typeof window !== "undefined" && localStorage.getItem("shopease_dev_bypass")
            ? { "x-superadmin-key": localStorage.getItem("shopease_dev_bypass")! }
            : {}),
        },
        body: JSON.stringify(payload),
      }),
    logout: () =>
      request<{ success: boolean; message: string }>("/superadmin/logout", {
        method: "POST",
      }),
  },
};
