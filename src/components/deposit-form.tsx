"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { SILHOUETTE_CONTRACT_ADDRESS } from "@/lib/silhouette";
import { ArrowDownToLine, ExternalLink, Copy, Check } from "lucide-react";

interface DepositFormProps {
  isAuthenticated: boolean;
}

export function DepositForm({ isAuthenticated }: DepositFormProps) {
  const { isConnected } = useAccount();
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    await navigator.clipboard.writeText(SILHOUETTE_CONTRACT_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isConnected) {
    return (
      <div className="p-6 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl text-center text-zinc-500 dark:text-zinc-400">
        Connect your wallet to deposit USDC
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <ArrowDownToLine className="w-5 h-5 text-green-500" />
        <h3 className="text-lg font-semibold">Deposit USDC</h3>
      </div>

      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl space-y-3">
        <p className="text-sm text-blue-700 dark:text-blue-300">
          To deposit USDC into Silhouette, use Hyperliquid&apos;s <code className="px-1 py-0.5 bg-blue-100 dark:bg-blue-800 rounded">spotSend</code> operation to send USDC to the Silhouette contract address:
        </p>

        <div className="flex items-center gap-2 p-3 bg-white dark:bg-zinc-800 rounded-lg">
          <code className="flex-1 text-sm font-mono break-all">
            {SILHOUETTE_CONTRACT_ADDRESS}
          </code>
          <button
            onClick={copyAddress}
            className="p-2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
            title="Copy address"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
          <p className="font-medium">Steps to deposit:</p>
          <ol className="list-decimal list-inside space-y-1 ml-2">
            <li>Ensure you have USDC on Hyperliquid (HyperCore)</li>
            <li>Use the Hyperliquid interface or API to initiate a spotSend</li>
            <li>Send USDC to the Silhouette contract address above</li>
            <li>Minimum deposit: 5 USDC</li>
            <li>Your balance will appear in Silhouette after confirmation</li>
          </ol>
        </div>

        <a
          href="https://app.hyperliquid.xyz"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          Open Hyperliquid
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {!isAuthenticated && (
        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 rounded-lg text-sm">
          Sign in to Silhouette above to track your deposits and manage your balance.
        </div>
      )}
    </div>
  );
}
