# Under The Table - Shielded USDC Transfers

A web application for private USDC transfers using [Silhouette Exchange](https://silhouette.exchange) on [Hyperliquid](https://hyperliquid.xyz).

## Features

- **Shielded Transfers**: Send USDC privately to any wallet address through Silhouette's Trusted Execution Environment (TEE)
- **Deposit Flow**: Deposit USDC from your Hyperliquid wallet to Silhouette via `spotSend`
- **Claim/Withdraw**: Recipients can claim their funds anytime by connecting their wallet
- **Wallet Connect**: Support for MetaMask, WalletConnect, and other Ethereum wallets
- **SIWE Authentication**: Secure Sign-In With Ethereum authentication

## How It Works

1. **Deposit**: Send USDC from your Hyperliquid (HyperCore) wallet to the Silhouette contract using `spotSend`
2. **Transfer**: Send a shielded transfer to any wallet address. The transaction stays private within Silhouette's TEE
3. **Claim**: The recipient connects their wallet and can withdraw the USDC to their HyperCore wallet at any time

## Getting Started

### Prerequisites

- Node.js 18+
- A wallet with USDC on Hyperliquid testnet
- [Get testnet USDC from the Hyperliquid faucet](https://hyperliquid.gitbook.io/hyperliquid-docs/onboarding/testnet-faucet)

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Add your WalletConnect project ID (optional)
# Get one at https://cloud.walletconnect.com
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Build

```bash
npm run build
npm run start
```

## Technical Stack

- [Next.js 16](https://nextjs.org) - React framework
- [wagmi](https://wagmi.sh) - React hooks for Ethereum
- [viem](https://viem.sh) - TypeScript interface for Ethereum
- [siwe](https://login.xyz) - Sign-In With Ethereum
- [Tailwind CSS](https://tailwindcss.com) - Styling

## Silhouette API

This app integrates with the [Silhouette Exchange API](https://docs.silhouette.exchange/docs/api):

- `login` - SIWE authentication
- `getBalances` - Check account balances
- `transfer` - Shielded internal transfers
- `initiateWithdrawal` - Withdraw to HyperCore
- `getWithdrawalStatus` - Check withdrawal status
- `getUserWithdrawals` - Withdrawal history

### Silhouette Contract Address

Deposits are made to: `0x2B065d0C4865a520bab6821C835a66B073e4e590`

## Network Support

- Hyperliquid Testnet (chain ID: 998)
- Hyperliquid Mainnet (chain ID: 999)
- Arbitrum (for additional wallet support)

## Security

- All transfers are processed within Silhouette's AWS Nitro Enclave
- SIWE authentication with 1-hour JWT tokens
- No private keys are stored or transmitted

## Disclaimer

This application is currently configured for **testnet** use. Use with caution and only with funds you can afford to lose.

## License

MIT
