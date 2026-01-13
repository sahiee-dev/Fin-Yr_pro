#!/bin/bash

# Blockchain Organ Donation System - Ganache Startup Script

echo "🔗 Starting Ganache Blockchain..."
echo "=================================="

# Start Ganache with 10 accounts, each with 100 ETH
ganache \
  --port 8545 \
  --accounts 10 \
  --defaultBalanceEther 100 \
  --gasLimit 6721975 \
  --gasPrice 20000000000 \
  --networkId 5777 \
  --mnemonic "organ donation blockchain system secure transparent immutable healthcare ethereum" \
  --verbose

echo ""
echo "✅ Ganache is running on http://localhost:8545"
echo "Network ID: 5777"
echo "Accounts: 10"
echo "Default Balance: 100 ETH"
echo ""
echo "Press Ctrl+C to stop the blockchain"
