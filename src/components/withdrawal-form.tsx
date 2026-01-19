"use client";

import { useState, useCallback, useEffect } from "react";
import { silhouetteAPI, type WithdrawalStatus } from "@/lib/silhouette";
import { ArrowUpFromLine, Loader2, CheckCircle, Clock, XCircle, RefreshCw } from "lucide-react";

interface WithdrawalFormProps {
  isAuthenticated: boolean;
  onWithdrawalComplete?: () => void;
}

export function WithdrawalForm({ isAuthenticated, onWithdrawalComplete }: WithdrawalFormProps) {
  const [amount, setAmount] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [withdrawals, setWithdrawals] = useState<WithdrawalStatus[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const fetchWithdrawals = useCallback(async () => {
    if (!isAuthenticated) return;

    setIsLoadingHistory(true);
    try {
      const response = await silhouetteAPI.getUserWithdrawals();
      setWithdrawals(response.withdrawals || []);
    } catch (err) {
      console.error("Failed to fetch withdrawals:", err);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWithdrawals();
    }
  }, [isAuthenticated, fetchWithdrawals]);

  const handleWithdrawal = useCallback(async () => {
    if (!amount) {
      setError("Please enter an amount");
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError("Invalid amount");
      return;
    }

    setIsWithdrawing(true);
    setError(null);
    setSuccess(null);

    try {
      // Convert to micro-USDC (6 decimals)
      const amountInMicroUsdc = Math.floor(amountNum * 1_000_000).toString();

      const result = await silhouetteAPI.initiateWithdrawal("USDC", amountInMicroUsdc);

      setSuccess(`Withdrawal initiated! ID: ${result.withdrawalId}`);
      setAmount("");
      onWithdrawalComplete?.();
      fetchWithdrawals();
    } catch (err) {
      console.error("Withdrawal error:", err);
      setError(err instanceof Error ? err.message : "Withdrawal failed");
    } finally {
      setIsWithdrawing(false);
    }
  }, [amount, onWithdrawalComplete, fetchWithdrawals]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case "failed":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl text-center text-zinc-500 dark:text-zinc-400">
        Authenticate with Silhouette to withdraw your funds
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <ArrowUpFromLine className="w-5 h-5 text-orange-500" />
        <h3 className="text-lg font-semibold">Withdraw / Claim USDC</h3>
      </div>

      <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
        <p className="text-sm text-orange-700 dark:text-orange-300">
          Withdraw your USDC from Silhouette back to your HyperCore wallet. If someone sent you a shielded transfer, your balance will appear above and you can claim it here.
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Amount (USDC)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            min="0"
            step="0.01"
            className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        <button
          onClick={handleWithdrawal}
          disabled={isWithdrawing || !amount}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isWithdrawing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <ArrowUpFromLine className="w-5 h-5" />
              Withdraw to HyperCore
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg text-sm">
          <CheckCircle className="w-4 h-4" />
          {success}
        </div>
      )}

      {/* Withdrawal History */}
      <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-700">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Withdrawal History
          </h4>
          <button
            onClick={fetchWithdrawals}
            disabled={isLoadingHistory}
            className="p-1 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingHistory ? "animate-spin" : ""}`} />
          </button>
        </div>

        {withdrawals.length === 0 ? (
          <p className="text-sm text-zinc-400 dark:text-zinc-500 text-center py-4">
            No withdrawals yet
          </p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {withdrawals.map((withdrawal) => (
              <div
                key={withdrawal.withdrawalId}
                className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg text-sm"
              >
                <div className="flex items-center gap-2">
                  {getStatusIcon(withdrawal.status)}
                  <span className="font-medium">{withdrawal.amount} {withdrawal.tokenSymbol}</span>
                </div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">
                  {withdrawal.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
