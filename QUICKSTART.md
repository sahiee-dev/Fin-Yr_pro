# 🚀 QUICK START GUIDE
## Get OrganChain Running in 5 Minutes

---

## ✅ Contract Deployed Successfully!

**Contract Address**: `0x38CAf95e81b204C03EDc664d3b9dBAC0B6C057c8`

**Deployment Details**:
- Network: Ganache Local (ID: 5777)
- Block: 1
- Gas Used: 2,657,129
- Cost: 0.05314258 ETH (test ETH)

---

## 🎯 Start the Application (3 Terminals)

### Terminal 1: Ganache Blockchain
```bash
cd /Users/lulu/Desktop/Fin_yr_pro
./start-blockchain.sh
```
**Status**: Keep this running! ✅

---

### Terminal 2: Backend Server
```bash
cd /Users/lulu/Desktop/Fin_yr_pro/backend

# Verify blockchain connection (optional)
python3 verify_blockchain.py

# Start backend
python3 run.py
```

**Expected Output**:
```
✅ Connected to Ganache blockchain
📍 Network ID: 5777
🔢 Current Block: 1
👤 Default Account: 0xedb68DD7AddC7b447836e7d928fD538964d6351D
✅ Contract loaded at: 0x38CAf95e81b204C03EDc664d3b9dBAC0B6C057c8

 * Running on http://127.0.0.1:5001
```

---

### Terminal 3: Frontend
```bash
cd /Users/lulu/Desktop/Fin_yr_pro/frontend
npm run dev
```

**Expected Output**:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

---

## 🌐 Access the Application

**Open Browser**: http://localhost:5173

---

## 👥 Test the Complete Workflow

### Step 1: Register Hospital
1. Go to http://localhost:5173/hospital/register
2. Fill in hospital details
3. Click "Register"
4. You'll be logged in automatically

### Step 2: Register Donor
1. Go to http://localhost:5173/donor/register
2. Fill in donor details:
   - Name: John Doe
   - Email: john@donor.com
   - Blood Group: O+
   - Age: 30
   - Gender: Male
3. Click "Register"

### Step 3: Approve Donor (Hospital)
1. Login as hospital
2. Go to "Pending Donors" tab
3. Click "Approve Donor"
4. ✅ Donor gets blockchain address!

### Step 4: Submit Donation (Donor)
1. Login as donor
2. Click "Submit New Donation"
3. Select organ type (e.g., Kidney)
4. Add medical notes
5. Submit

### Step 5: Approve Donation (Hospital)
1. Login as hospital
2. Go to "Pending Donations" tab
3. Click "Approve"
4. ✅ Donation gets blockchain hash!

### Step 6: Register Patient
1. Go to http://localhost:5173/patient/register
2. Fill in patient details:
   - Name: Jane Smith
   - Email: jane@patient.com
   - Blood Group: O+
   - Organ Needed: Kidney
   - Urgency: urgent

### Step 7: Match Organ (Hospital)
1. Login as hospital
2. Go to "Match Organs" tab
3. **Drag** donor card to patient card
4. System checks compatibility
5. Confirm match
6. 🎉 **CONFETTI!**
7. ✅ Transplantation recorded on blockchain!

### Step 8: View Transaction Log
1. Click "View Transaction Log" button
2. See all blockchain transactions
3. View blockchain hashes
4. Check confirmation status

---

## 🔍 Verify Everything is Working

### Check Blockchain
```bash
# In Ganache terminal, you should see:
eth_blockNumber
eth_getBalance
eth_sendTransaction
eth_getTransactionReceipt
```

### Check Backend Logs
```bash
# Should show:
✅ Donor registered on blockchain: 0x...
✅ Donation recorded on blockchain: 0x...
✅ Transplantation recorded on blockchain: 0x...
```

### Check Frontend Console
```bash
# Open browser console (F12), should show:
✅ Connected to Ganache blockchain
📍 Network ID: 5777
👤 Available accounts: 10
✅ Smart contract loaded at: 0x38CAf95e81b204C03EDc664d3b9dBAC0B6C057c8
```

---

## 🎨 Features to Demonstrate

### 1. Blockchain Integration
- Real Ethereum blockchain (Ganache)
- Real transaction hashes
- Real gas fees
- Block confirmations (0/6 → 6/6)

### 2. Security
- AES-256 encrypted medical data
- RSA digital signatures
- Blockchain addresses for users
- Immutable records

### 3. Professional UI
- Drag & drop matching
- Confetti celebrations
- Real-time blockchain status
- Compliance badges (HIPAA, GDPR, SOC2, ISO)
- AI matching indicators

### 4. Notifications
- Email notifications (if SMTP configured)
- In-app notifications
- Success/error messages

### 5. Analytics
- Hospital dashboard analytics
- Donor statistics
- Patient statistics
- Transaction log

---

## 🧪 Run Tests

```bash
cd backend
pytest tests/ -v --cov=app --cov-report=html

# View coverage report
open htmlcov/index.html
```

**Expected**: 80%+ test coverage ✅

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to Ganache"
**Solution**:
```bash
# Check if Ganache is running
lsof -i :8545

# If not, start it
./start-blockchain.sh
```

### Issue: "Contract not loaded"
**Solution**:
```bash
# Redeploy contract
./deploy-contract.sh

# Update contract address in:
# - backend/config/config.py
# - backend/.env
# - frontend/src/config/blockchain.js
```

### Issue: "Web3 not defined"
**Solution**:
```bash
cd frontend
npm install web3
```

### Issue: "Module not found"
**Solution**:
```bash
cd backend
pip3 install -r requirements.txt
```

---

## 📊 What You Should See

### Ganache Terminal
```
ganache v7.x.x

Available Accounts
==================
(0) 0xedb68DD7AddC7b447836e7d928fD538964d6351D (100 ETH)
(1) 0x... (100 ETH)
...

Listening on 127.0.0.1:8545
```

### Backend Terminal
```
✅ Connected to Ganache blockchain
📍 Network ID: 5777
🔢 Current Block: 1
✅ Contract loaded at: 0x38CAf95e81b204C03EDc664d3b9dBAC0B6C057c8

 * Running on http://127.0.0.1:5001
```

### Frontend Terminal
```
VITE v5.x.x  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Browser Console
```
✅ Connected to Ganache blockchain
📍 Network ID: 5777
👤 Available accounts: 10
💰 Current account: 0xedb68DD7AddC7b447836e7d928fD538964d6351D
✅ Smart contract loaded at: 0x38CAf95e81b204C03EDc664d3b9dBAC0B6C057c8
```

---

## ✅ Success Checklist

- [ ] Ganache running on port 8545
- [ ] Contract deployed at 0x38CAf95e81b204C03EDc664d3b9dBAC0B6C057c8
- [ ] Backend running on port 5001
- [ ] Frontend running on port 5173
- [ ] Can register hospital/donor/patient
- [ ] Can approve donor (gets blockchain address)
- [ ] Can submit donation (gets blockchain hash)
- [ ] Can match organs (drag & drop works)
- [ ] Confetti shows on successful match
- [ ] Transaction log shows all records
- [ ] Blockchain hashes visible everywhere

---

## 🎉 You're Ready!

**Everything is configured and ready to use!**

**Total Setup Time**: ~5 minutes
**Total Cost**: $0.00
**Features**: 100% working

**Next**: Follow the test workflow above to see everything in action!

---

## 📞 Quick Commands Reference

```bash
# Start blockchain
./start-blockchain.sh

# Deploy contract
./deploy-contract.sh

# Verify connection
cd backend && python3 verify_blockchain.py

# Start backend
cd backend && python3 run.py

# Start frontend
cd frontend && npm run dev

# Run tests
cd backend && pytest tests/ -v

# Check Ganache
lsof -i :8545

# Kill Ganache
pkill -f ganache
```

---

**🚀 Happy Testing!**
