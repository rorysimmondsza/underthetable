// Silhouette API Client
// Based on https://docs.silhouette.exchange/docs/api

const API_BASE_URL = "https://api.silhouette.exchange/v0";

// Silhouette contract address for deposits via Hyperliquid spotSend
export const SILHOUETTE_CONTRACT_ADDRESS = "0x2B065d0C4865a520bab6821C835a66B073e4e590";

export interface SilhouetteBalance {
  token: string;
  available: string;
  locked: string;
  total: string;
  availableFormatted: string;
  lockedFormatted: string;
  totalFormatted: string;
}

export interface SilhouetteBalancesResponse {
  balances: SilhouetteBalance[];
}

export interface WithdrawalStatus {
  withdrawalId: string;
  status: "pending" | "completed" | "failed";
  tokenSymbol: string;
  amount: string;
  txHash?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Order {
  orderId: string;
  side: "buy" | "sell";
  orderType: "limit" | "market";
  baseToken: string;
  quoteToken: string;
  amount: string;
  price?: string;
  status: "pending" | "open" | "filled" | "partially_filled" | "cancelled" | "expired" | "failed";
  createdAt: string;
}

export class SilhouetteAPI {
  private bearerToken: string | null = null;

  setToken(token: string) {
    this.bearerToken = token;
  }

  clearToken() {
    this.bearerToken = null;
  }

  private async request<T>(operation: string, params?: Record<string, unknown>): Promise<T> {
    if (!this.bearerToken) {
      throw new Error("Not authenticated. Please login first.");
    }

    const response = await fetch(API_BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.bearerToken}`,
      },
      body: JSON.stringify({ operation, ...params }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Request failed" }));
      throw new Error(error.message || `API error: ${response.status}`);
    }

    return response.json();
  }

  // Login with SIWE message and signature
  async login(message: string, signature: string): Promise<{ token: string }> {
    const response = await fetch(API_BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        operation: "login",
        message,
        signature,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Login failed" }));
      throw new Error(error.message || `Login error: ${response.status}`);
    }

    const data = await response.json();
    this.bearerToken = data.token;
    return data;
  }

  // Get account balances
  async getBalances(): Promise<SilhouetteBalancesResponse> {
    return this.request<SilhouetteBalancesResponse>("getBalances");
  }

  // Initiate a withdrawal
  async initiateWithdrawal(tokenSymbol: string, amount: string): Promise<{ withdrawalId: string }> {
    return this.request<{ withdrawalId: string }>("initiateWithdrawal", {
      tokenSymbol,
      amount,
    });
  }

  // Get withdrawal status
  async getWithdrawalStatus(withdrawalId: string): Promise<WithdrawalStatus> {
    return this.request<WithdrawalStatus>("getWithdrawalStatus", { withdrawalId });
  }

  // Get user withdrawals history
  async getUserWithdrawals(): Promise<{ withdrawals: WithdrawalStatus[] }> {
    return this.request<{ withdrawals: WithdrawalStatus[] }>("getUserWithdrawals");
  }

  // Create an order
  async createOrder(params: {
    side: "buy" | "sell";
    orderType: "limit" | "market";
    baseToken: string;
    quoteToken: string;
    amount: string;
    price?: string;
  }): Promise<{ orderId: string }> {
    return this.request<{ orderId: string }>("createOrder", params);
  }

  // Cancel an order
  async cancelOrder(orderId: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>("cancelOrder", { orderId });
  }

  // Get user orders
  async getUserOrders(status?: string): Promise<{ orders: Order[] }> {
    return this.request<{ orders: Order[] }>("getUserOrders", status ? { status } : undefined);
  }

  // Transfer balance to another user (internal transfer within Silhouette)
  // Note: This operation allows shielded transfers between Silhouette accounts
  async transfer(params: {
    recipientAddress: string;
    tokenSymbol: string;
    amount: string;
  }): Promise<{ transferId: string }> {
    return this.request<{ transferId: string }>("transfer", params);
  }
}

// Singleton instance
export const silhouetteAPI = new SilhouetteAPI();
