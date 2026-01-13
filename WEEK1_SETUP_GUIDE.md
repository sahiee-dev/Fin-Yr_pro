# Week 1: Blockchain Foundation - Setup Guide

## 🎯 Objective
Deploy OrganDonation smart contract to local Ganache blockchain and integrate Web3.

---

## 📋 Prerequisites Installed
- ✅ Ganache CLI
- ✅ Truffle
- ✅ Web3.js (frontend)
- ✅ Web3.py (backend)

---

## 🚀 Step-by-Step Setup

### Step 1: Start Ganache Blockchain

Open a new terminal and run:

```bash
cd /Users/lulu/Desktop/Fin_yr_pro
./start-blockchain.sh
```

**Expected Output**:
```
🔗 Starting Ganache Blockchain...
==================================
ganache v7.x.x

Available Accounts
==================
(0) 0x... (100 ETH)
(1) 0x... (100 ETH)
...

Listening on 127.0.0.1:8545
```

**✅ Keep this terminal running!**

---

### Step 2: Deploy Smart Contract

Open a **new terminal** and run:

```bash
cd /Users/lulu/Desktop/Fin_yr_pro
./deploy-contract.sh
```

**Expected Output**:
```
📝 Deploying OrganDonation Smart Contract...
=============================================

1. Compiling contracts...
Compiling ./backend/app/contracts/OrganDonation.sol...

2. Deploying to Ganache...
Deploying 'OrganDonation'
   > transaction hash:    0x...
   > contract address:    0x5FbDB2315678afecb367f032d93F642f64180aa3
   > block number:        1
   > gas used:            2847291
   
✅ Deployment Complete!
```

**📝 IMPORTANT**: Copy the contract address!

---

### Step 3: Update Configuration

#### 3.1 Update Backend Config

Edit `backend/config/config.py`:

```python
# Replace with your deployed contract address
ORGAN_DONATION_CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3'
```

#### 3.2 Create/Update .env file

Create `backend/.env`:

```bash
GANACHE_URL=http://localhost:8545
ORGAN_DONATION_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

#### 3.3 Update Frontend Config

Create `frontend/src/config/blockchain.js`:

```javascript
export const BLOCKCHAIN_CONFIG = {
    ganacheUrl: 'http://localhost:8545',
    networkId: 5777,
    contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3'
};
```

---

### Step 4: Verify Contract ABI

Check that the ABI file was created:

```bash
ls -la backend/app/build/contracts/OrganDonation.json
```

This file contains the contract ABI needed for Web3 interaction.

---

### Step 5: Test Blockchain Connection

#### Backend Test:

```bash
cd backend
python3 -c "from app.services.blockchain_service import blockchain_service; print('Connected:', blockchain_service.is_connected())"
```

**Expected**: `Connected: True`

#### Frontend Test:

Add to any component temporarily:

```javascript
import web3Service from './services/web3Service';

useEffect(() => {
    web3Service.init().then(connected => {
        console.log('Web3 Connected:', connected);
    });
}, []);
```

---

### Step 6: Start Application

#### Terminal 1 (Ganache - Already Running):
```bash
./start-blockchain.sh
```

#### Terminal 2 (Backend):
```bash
cd backend
python3 run.py
```

#### Terminal 3 (Frontend):
```bash
cd frontend
npm run dev
```

---

## ✅ Verification Checklist

- [ ] Ganache is running on port 8545
- [ ] Smart contract deployed successfully
- [ ] Contract address copied to config files
- [ ] ABI file exists in build/contracts/
- [ ] Backend connects to Ganache
- [ ] Frontend connects to Ganache
- [ ] Can see blockchain status in UI

---

## 🔍 Troubleshooting

### Issue: "Cannot connect to Ganache"
**Solution**: Make sure Ganache is running in a separate terminal

### Issue: "Contract not deployed"
**Solution**: Run `./deploy-contract.sh` again

### Issue: "Invalid contract address"
**Solution**: Check that the address in config matches deployment output

### Issue: "Web3 not defined"
**Solution**: Run `npm install web3` in frontend directory

---

## 📊 What You Should See

### In Ganache Terminal:
```
eth_blockNumber
eth_getBalance
eth_sendTransaction
...
```

### In Browser Console:
```
✅ Connected to Ganache blockchain
📍 Network ID: 5777
👤 Available accounts: 10
💰 Current account: 0x...
✅ Smart contract loaded at: 0x...
```

### In Backend Logs:
```
✅ Connected to Ganache blockchain
📍 Network ID: 5777
🔢 Current Block: 1
👤 Default Account: 0x...
✅ Contract loaded at: 0x...
```

---

## 🎉 Success Criteria

You've successfully completed Week 1 when:

1. ✅ Ganache blockchain is running
2. ✅ Smart contract is deployed
3. ✅ Backend connects to blockchain
4. ✅ Frontend connects to blockchain
5. ✅ Can see real blockchain data in UI
6. ✅ Transactions create real blockchain hashes

---

## 📝 Next Steps (Week 2)

- Implement AES-256 encryption
- Add RSA key pair generation
- Integrate blockchain transactions in workflows
- Test end-to-end donation flow with real blockchain

---

## 🆘 Need Help?

Common commands:

```bash
# Check if Ganache is running
lsof -i :8545

# Kill Ganache if stuck
pkill -f ganache

# Restart blockchain
./start-blockchain.sh

# Redeploy contract
./deploy-contract.sh

# Check contract address
cat backend/config/config.py | grep CONTRACT_ADDRESS
```

---

**Status**: Ready for implementation ✅
**Estimated Time**: 2-3 hours
**Difficulty**: Medium
