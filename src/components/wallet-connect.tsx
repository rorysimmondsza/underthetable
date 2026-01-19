"use client";

import { useAccount, useConnect, useDisconnect, useSignMessage } from "wagmi";
import { useState, useCallback } from "react";
import { createSiweMessage, generateNonce } from "@/lib/siwe";
import { silhouetteAPI } from "@/lib/silhouette";
import { formatAddress } from "@/lib/utils";
import { Wallet, LogOut, Loader2, Shield } from "lucide-react";

interface WalletConnectProps {
  onAuthChange?: (isAuthenticated: boolean) => void;
}

export function WalletConnect({ onAuthChange }: WalletConnectProps) {
  const { address, isConnected, chain } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync } = useSignMessage();

  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = useCallback(async () => {
    if (!address || !chain) return;

    setIsAuthenticating(true);
    setError(null);

    try {
      const nonce = generateNonce();
      const message = createSiweMessage(address, chain.id, nonce);
      const messageString = message.prepareMessage();

      const signature = await signMessageAsync({ message: messageString });

      await silhouetteAPI.login(messageString, signature);

      setIsAuthenticated(true);
      onAuthChange?.(true);
    } catch (err) {
      console.error("Authentication error:", err);
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setIsAuthenticating(false);
    }
  }, [address, chain, signMessageAsync, onAuthChange]);

  const handleDisconnect = useCallback(() => {
    disconnect();
    silhouetteAPI.clearToken();
    setIsAuthenticated(false);
    onAuthChange?.(false);
  }, [disconnect, onAuthChange]);

  if (!isConnected) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-2">
          Connect your wallet to start making shielded USDC transfers
        </p>
        {connectors.map((connector) => (
          <button
            key={connector.uid}
            onClick={() => connect({ connector })}
            disabled={isPending}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-lg font-medium hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Wallet className="w-5 h-5" />
            )}
            {connector.name}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between p-3 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isAuthenticated ? "bg-green-500" : "bg-yellow-500"}`} />
          <span className="text-sm font-medium">{formatAddress(address!)}</span>
          {chain && (
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              ({chain.name})
            </span>
          )}
        </div>
        <button
          onClick={handleDisconnect}
          className="p-2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
          title="Disconnect"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      {!isAuthenticated && (
        <button
          onClick={handleAuth}
          disabled={isAuthenticating}
          className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAuthenticating ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Shield className="w-5 h-5" />
          )}
          {isAuthenticating ? "Authenticating..." : "Sign in to Silhouette"}
        </button>
      )}

      {isAuthenticated && (
        <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg text-sm">
          <Shield className="w-4 h-4" />
          Authenticated with Silhouette
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
