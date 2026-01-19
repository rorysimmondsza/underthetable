"use client";

import { useState, useCallback } from "react";
import { silhouetteAPI } from "@/lib/silhouette";
import { isValidEthereumAddress } from "@/lib/utils";
import { Send, Loader2, Shield, CheckCircle } from "lucide-react";

interface TransferFormProps {
  isAuthenticated: boolean;
  onTransferComplete?: () => void;
}

export function TransferForm({ isAuthenticated, onTransferComplete }: TransferFormProps) {
  const [recipientAddress, setRecipientAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleTransfer = useCallback(async () => {
    if (!recipientAddress || !amount) {
      setError("Please fill in all fields");
      return;
    }

    if (!isValidEthereumAddress(recipientAddress)) {
      setError("Invalid recipient address");
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError("Invalid amount");
      return;
    }

    setIsTransferring(true);
    setError(null);
    setSuccess(null);

    try {
      // Convert to micro-USDC (6 decimals)
      const amountInMicroUsdc = Math.floor(amountNum * 1_000_000).toString();

      const result = await silhouetteAPI.transfer({
        recipientAddress,
        tokenSymbol: "USDC",
        amount: amountInMicroUsdc,
      });

      setSuccess(`Transfer initiated! ID: ${result.transferId}`);
      setRecipientAddress("");
      setAmount("");
      onTransferComplete?.();
    } catch (err) {
      console.error("Transfer error:", err);
      setError(err instanceof Error ? err.message : "Transfer failed");
    } finally {
      setIsTransferring(false);
    }
  }, [recipientAddress, amount, onTransferComplete]);

  if (!isAuthenticated) {
    return (
      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl text-center text-zinc-500 dark:text-zinc-400">
        Authenticate with Silhouette to make shielded transfers
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Send className="w-5 h-5 text-indigo-500" />
        <h3 className="text-lg font-semibold">Shielded Transfer</h3>
      </div>

      <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
        <div className="flex items-start gap-2 text-sm text-indigo-700 dark:text-indigo-300">
          <Shield className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>
            Send USDC privately to any wallet address. The recipient will receive the funds in their Silhouette balance, which they can claim at any time.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Recipient Address
          </label>
          <input
            type="text"
            value={recipientAddress}
            onChange={(e) => setRecipientAddress(e.target.value)}
            placeholder="0x..."
            className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm"
          />
        </div>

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
            className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        <button
          onClick={handleTransfer}
          disabled={isTransferring || !recipientAddress || !amount}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isTransferring ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Shield className="w-5 h-5" />
              Send Shielded Transfer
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
    </div>
  );
}
