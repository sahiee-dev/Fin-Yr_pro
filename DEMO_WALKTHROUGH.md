# 🎓 Demo Walkthrough Guide

## Complete Demo Flow for Final Year Project Presentation

This guide walks you through demonstrating the **Blockchain-Based Organ Donation System** with **AI-Powered Matching**.

---

## 🚀 Quick Start Commands

Open **4 terminal windows** and run:

```bash
# Terminal 1: Blockchain (Ganache)
cd ~/Desktop/Fin_yr_pro && ganache-cli

# Terminal 2: Deploy Contracts (first time only)
cd ~/Desktop/Fin_yr_pro && truffle migrate --reset

# Terminal 3: Backend
cd ~/Desktop/Fin_yr_pro/backend && python3 run.py

# Terminal 4: Frontend
cd ~/Desktop/Fin_yr_pro/frontend && npm start
```

---

## 📋 Demo Script

### **Part 1: Home Page (2 min)**
1. Open browser → `http://localhost:5173`
2. **Show**:
   - Hero section with animated typing
   - "How It Works" section
   - Statistics cards
   - Blockchain visualization

### **Part 2: Hospital Registration & Login (1 min)**
1. Click **Hospital Portal** → **Register**
2. Fill in hospital details → Submit
3. Login with credentials
4. **Show**: Dashboard with blockchain status, MetaMask simulation

### **Part 3: Donor Flow (3 min)**

| Step | Action | What to Show |
|------|--------|--------------|
| 1 | Go to Home → **Become a Donor** | Registration form |
| 2 | Fill in donor details with Blood Group: **O+** | Form fields |
| 3 | Submit registration | Success message |
| 4 | Login as donor | Donor Dashboard |
| 5 | Click **Register Organ** | Organ donation form |
| 6 | Select organ: **Kidney** | Organ options |
| 7 | Submit donation | Pending status |

### **Part 4: Patient Flow (3 min)**

| Step | Action | What to Show |
|------|--------|--------------|
| 1 | Go to Home → **Register as Patient** | Registration form |
| 2 | Fill in patient details with Blood Group: **A+** | Form fields |
| 3 | Select Organ Needed: **Kidney** | Organ options |
| 4 | Set Urgency: **Critical** | Urgency dropdown |
| 5 | Submit registration | Success message |
| 6 | Login as patient | Patient Dashboard |
| 7 | Show waiting status | Organ request pending |

### **Part 5: Hospital Approval Flow (3 min)**

| Step | Action | What to Show |
|------|--------|--------------|
| 1 | Login as Hospital | Hospital Dashboard |
| 2 | Tab 1: **Pending Donors** | Click **Approve** |
| 3 | Tab 2: **Pending Donations** | Click **Approve** |
| 4 | Tab 3: **Patients Waiting** | Show patient list |

### **Part 6: AI-Powered Matching (4 min) ⭐**

**This is the KEY part showing ML integration!**

1. Go to Tab 4: **🎯 AI-Powered Matching**
2. **Show**:
   - 🤖 AI Recommendations Section (purple gradient)
   - Match cards with compatibility scores
   - "Analyzing potential matches..." loading animation
3. **Explain**:
   - "Our ML model analyzes 20+ features"
   - "Achieves 83.5% accuracy on kidney matching"
   - "Uses GradientBoosting algorithm"
4. **Demo Drag & Drop**:
   - Drag donor card → Drop on patient card
   - Show blood compatibility check
   - Show compatibility score popup
   - Click **Proceed** → 🎉 Confetti!
5. **Show**: Transaction recorded on blockchain

### **Part 7: Transaction Log (2 min)**

1. Click **View Transaction Log**
2. **Show**:
   - All blockchain transactions
   - Transaction hashes
   - Block numbers
   - Timestamps

---

## 🧠 Key Technical Points to Mention

### Machine Learning
- "We trained **4 separate models** for each organ type"
- "Kidney model uses **GradientBoosting** with 83.5% accuracy"
- "Features include age diff, weight diff, blood compatibility, organ health score"

### Blockchain
- "Every transaction is immutable and transparent"
- "Uses **Ganache** local blockchain for demo"
- "Smart contracts written in **Solidity**"

### Technology Stack
| Component | Technology |
|-----------|------------|
| Frontend | React + Vite + Material-UI |
| Backend | Flask + SQLite |
| Blockchain | Solidity + Truffle + Ganache |
| ML | scikit-learn + GradientBoosting |

---

## 🎯 Demo Checklist

Before presentation, verify:
- [ ] Ganache running (shows accounts)
- [ ] Backend running (no sklearn errors)
- [ ] Frontend running (localhost:5173)
- [ ] Models trained (`backend/app/ml/models/*.pkl` exist)

---

## 🚨 Troubleshooting

| Issue | Solution |
|-------|----------|
| "No module named sklearn" | Run `pip3 install scikit-learn` |
| "Network Error" in frontend | Check if backend is running on port 5001 |
| "Contract not found" | Run `truffle migrate --reset` |
| Models not loading | Run `python3 backend/app/ml/train_model.py` |

---

## 📊 Model Accuracy to Mention

| Organ | Accuracy | F1 Score |
|-------|----------|----------|
| Kidney | 83.5% | 90.5% |
| Heart | 95.5% | 88.9% |
| Liver | 96.5% | 95.7% |
| Lung | 98.0% | 92.6% |

---

## 💬 Sample Q&A Answers

**Q: How does the AI matching work?**
> "We use a GradientBoosting classifier that analyzes 20 features including blood compatibility, age difference, weight difference, and organ health scores. The model was trained on 1000+ data points with 5-fold cross-validation."

**Q: Is the blockchain real?**
> "We're using Ganache, a local Ethereum blockchain for development. In production, this could connect to a real Ethereum network or a private healthcare blockchain."

**Q: Why different accuracies for different organs?**
> "Each organ has unique matching criteria based on UNOS guidelines. Kidney matching is more complex due to real clinical data variability."

---

## ✅ Success Criteria

Your demo is successful if you show:
1. ✅ Complete donor → patient → hospital → match flow
2. ✅ AI recommendations with % compatibility scores
3. ✅ Drag-drop matching with blood type validation
4. ✅ Blockchain transaction records
5. ✅ Confetti celebration on successful match!

---

**Good luck with your presentation! 🎉**
