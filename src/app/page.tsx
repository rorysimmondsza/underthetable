"use client";

import { useState, useCallback } from "react";
import { WalletConnect } from "@/components/wallet-connect";
import { BalanceDisplay } from "@/components/balance-display";
import { DepositForm } from "@/components/deposit-form";
import { TransferForm } from "@/components/transfer-form";
import { WithdrawalForm } from "@/components/withdrawal-form";
import { Shield, Eye, EyeOff, Github } from "lucide-react";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<"deposit" | "transfer" | "withdraw">("transfer");
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefreshBalances = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black">
      {/* Header */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Under The Table</h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Shielded USDC Transfers</p>
            </div>
          </div>
          <a
            href="https://github.com/silhouette-exchange"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
          >
            <Github className="w-5 h-5" />
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">
            Private USDC Transfers
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Send USDC privately using Silhouette Exchange. Your transfers are shielded through a Trusted Execution Environment (TEE), keeping your transactions confidential.
          </p>
        </div>

        {/* Privacy Features */}
        <div className="grid md:grid-cols-3 gap-4 mb-10">
          <div className="p-4 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700">
            <div className="flex items-center gap-2 mb-2">
              <EyeOff className="w-5 h-5 text-indigo-500" />
              <h3 className="font-semibold">Shielded Transfers</h3>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Transfers happen within Silhouette&apos;s enclave, hidden from public view
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-green-500" />
              <h3 className="font-semibold">TEE Protected</h3>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Powered by AWS Nitro Enclaves for secure computation
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-5 h-5 text-orange-500" />
              <h3 className="font-semibold">Claim Anytime</h3>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Recipients can withdraw funds to their wallet whenever ready
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column - Wallet & Balance */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 p-6">
              <h2 className="text-lg font-semibold mb-4">Connect Wallet</h2>
              <WalletConnect onAuthChange={setIsAuthenticated} />
            </div>

            <div className="bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 p-6">
              <BalanceDisplay key={refreshKey} isAuthenticated={isAuthenticated} />
            </div>
          </div>

          {/* Right Column - Actions */}
          <div className="bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 p-6">
            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg mb-6">
              <button
                onClick={() => setActiveTab("deposit")}
                className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                  activeTab === "deposit"
                    ? "bg-white dark:bg-zinc-700 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                Deposit
              </button>
              <button
                onClick={() => setActiveTab("transfer")}
                className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                  activeTab === "transfer"
                    ? "bg-white dark:bg-zinc-700 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                Transfer
              </button>
              <button
                onClick={() => setActiveTab("withdraw")}
                className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                  activeTab === "withdraw"
                    ? "bg-white dark:bg-zinc-700 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                Withdraw
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === "deposit" && (
              <DepositForm isAuthenticated={isAuthenticated} />
            )}
            {activeTab === "transfer" && (
              <TransferForm
                isAuthenticated={isAuthenticated}
                onTransferComplete={handleRefreshBalances}
              />
            )}
            {activeTab === "withdraw" && (
              <WithdrawalForm
                isAuthenticated={isAuthenticated}
                onWithdrawalComplete={handleRefreshBalances}
              />
            )}
          </div>
        </div>

        {/* How It Works */}
        <div className="mt-10 p-6 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700">
          <h2 className="text-xl font-bold mb-4">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="font-semibold">Deposit</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Send USDC from your Hyperliquid wallet to the Silhouette contract using spotSend
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="font-semibold">Transfer</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Send a shielded transfer to any wallet address. The transaction stays private within Silhouette
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="font-semibold">Claim</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                The recipient can claim funds anytime by connecting their wallet and withdrawing
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
          <p>
            Powered by{" "}
            <a
              href="https://silhouette.exchange"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Silhouette Exchange
            </a>
            {" "}on{" "}
            <a
              href="https://hyperliquid.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Hyperliquid
            </a>
          </p>
          <p className="mt-1 text-xs">
            Currently on testnet. Use with caution.
          </p>
        </footer>
      </main>
    </div>
  );
}
