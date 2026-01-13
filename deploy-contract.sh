#!/bin/bash

# Deploy Smart Contract to Ganache

echo "📝 Deploying OrganDonation Smart Contract..."
echo "============================================="

# Compile contracts
echo "1. Compiling contracts..."
truffle compile

echo ""
echo "2. Deploying to Ganache..."
truffle migrate --network development --reset

echo ""
echo "✅ Deployment Complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Check backend/app/build/contracts/OrganDonation.json for ABI"
echo "2. Copy contract address to backend/config/config.py"
echo "3. Update ORGAN_DONATION_CONTRACT_ADDRESS in .env"
