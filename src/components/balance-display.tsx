"use client";

import { useState, useEffect, useCallback } from "react";
import { silhouetteAPI, type SilhouetteBalance } from "@/lib/silhouette";
import { RefreshCw, Coins } from "lucide-react";

interface BalanceDisplayProps {
  isAuthenticated: boolean;
}

export function BalanceDisplay({ isAuthenticated }: BalanceDisplayProps) {
  const [balances, setBalances] = useState<SilhouetteBalance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBalances = useCallback(async () => {
    if (!isAuthenticated) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await silhouetteAPI.getBalances();
      setBalances(response.balances || []);
    } catch (err) {
      console.error("Failed to fetch balances:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch balances");
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchBalances();
    }
  }, [isAuthenticated, fetchBalances]);

  if (!isAuthenticated) {
    return (
      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl text-center text-zinc-500 dark:text-zinc-400">
        Connect and authenticate to view your balances
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Coins className="w-5 h-5" />
          Your Silhouette Balances
        </h3>
        <button
          onClick={fetchBalances}
          disabled={isLoading}
          className="p-2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors disabled:opacity-50"
          title="Refresh balances"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      {balances.length === 0 && !isLoading && !error && (
        <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl text-center text-zinc-500 dark:text-zinc-400">
          No balances found. Deposit USDC to get started.
        </div>
      )}

      <div className="grid gap-3">
        {balances.map((balance) => (
          <div
            key={balance.token}
            className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-lg">{balance.token}</span>
              <span className="text-xl font-bold">{balance.totalFormatted}</span>
            </div>
            <div className="flex justify-between text-sm text-zinc-500 dark:text-zinc-400">
              <span>Available: {balance.availableFormatted}</span>
              <span>Locked: {balance.lockedFormatted}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
