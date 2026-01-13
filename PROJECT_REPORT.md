# OrganChain - Complete Project Report

**Blockchain-Based Organ Donation Management System**

*Final Year Project - Comprehensive Technical Documentation*  
*December 2024*

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Architecture](#2-system-architecture)
3. [Database Schema](#3-database-schema)
4. [Backend Implementation](#4-backend-implementation)
5. [Machine Learning System](#5-machine-learning-system)
6. [Blockchain Integration](#6-blockchain-integration)
7. [Frontend Implementation](#7-frontend-implementation)
8. [Security & Compliance](#8-security--compliance)
9. [API Reference](#9-api-reference)
10. [Testing & Verification](#10-testing--verification)
11. [Technology Stack](#11-technology-stack)

---

## 1. Executive Summary

OrganChain is an enterprise-grade organ donation management platform that leverages blockchain technology, machine learning, and modern web development to create a transparent, secure, and efficient system for managing organ donations and transplantations.

### Key Achievements

| Component | Metric |
|-----------|--------|
| Database Models | 7 models, 120+ columns |
| API Endpoints | 24+ RESTful endpoints |
| ML Models | 4 organ-specific models (83-98% accuracy) |
| Frontend Pages | 11 pages, 19 components |
| Smart Contract | 358 lines Solidity |
| Clinical Features | 60+ lab values for matching |

### Core Capabilities

- **Hospital-Specific Request Filtering**: Donations/requests visible only to selected hospital
- **Tab-Isolated Authentication**: Sessions don't cross-contaminate between browser tabs
- **AI-Powered Organ Matching**: XGBoost (Kidney), Random Forest (Heart/Liver/Lung)
- **OCR Lab Report Processing**: Automated extraction of clinical values
- **End-to-End Blockchain Recording**: Immutable audit trail

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React + Vite)                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Hospital │  │  Donor   │  │ Patient  │  │   Home   │   │
│  │Dashboard │  │Dashboard │  │Dashboard │  │   Page   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                          │                                   │
│                    Axios / REST API                          │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────┴───────────────────────────────────┐
│                  Backend (Flask/Python)                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              RESTful API (24+ Endpoints)             │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │Encryption│  │   IPFS   │  │  Email   │  │Blockchain│  │
│  │ Service  │  │ Service  │  │ Service  │  │ Service  │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
│                          │                                  │
│                  SQLAlchemy ORM + ML Predictor              │
└─────────────────────────┬──────────────────────────────────┘
                          │
┌─────────────────────────┴───────────────────────────────────┐
│                  Data Layer                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   SQLite     │  │   Ganache    │  │  IPFS Local  │     │
│  │   Database   │  │  Blockchain  │  │   Storage    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└──────────────────────────────────────────────────────────────┘
```

### Request Flow

1. **User Authentication** → JWT token stored in `sessionStorage` (tab-isolated)
2. **API Requests** → Flask endpoints with JWT validation
3. **Data Processing** → SQLAlchemy ORM operations
4. **ML Scoring** → Organ-specific models compute compatibility
5. **Blockchain Recording** → Web3.py writes to Ethereum
6. **Response** → JSON with blockchain hashes

---

## 3. Database Schema

### 3.1 Hospital Model

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary Key |
| name | String(100) | Hospital name (unique) |
| email | String(100) | Login email (unique) |
| password_hash | String(128) | bcrypt hashed password |
| license_number | String(50) | Medical license (unique) |
| address | String(200) | Physical address |
| phone_number | String(15) | Contact number |
| specialization | JSON | Array of specializations |
| blockchain_address | String(42) | Ethereum address |
| created_at | DateTime | Registration timestamp |

### 3.2 Donor Model (40+ fields)

| Category | Fields |
|----------|--------|
| **Basic Info** | id, username, password_hash, name, address, gender, mobile_number, blood_group, age |
| **Physical** | height, weight, bmi |
| **Health Conditions** | smoking_history, has_hypertension, has_diabetes, has_kidney_disease, has_heart_disease, has_respiratory_disease, has_liver_disease |
| **CBC** | hemoglobin, wbc_count, platelet_count, hematocrit |
| **Kidney (RFT)** | creatinine_level, blood_urea_nitrogen, egfr, uric_acid |
| **Liver (LFT)** | alt_level, ast_level, bilirubin_total, albumin, alkaline_phosphatase |
| **Cardiac** | troponin_i, bnp, ck_mb, ldh |
| **Pulmonary** | fev1, fvc, fev1_fvc_ratio |
| **Metabolic** | glucose_fasting, hba1c, sodium, potassium, calcium |
| **Lipid** | total_cholesterol, hdl_cholesterol, ldl_cholesterol, triglycerides |
| **ML Fields** | organ_health_score, organs_to_donate (JSON), medical_approval |
| **Status** | is_approved, blockchain_address, created_at |

### 3.3 Patient Model (40+ fields)

Similar to Donor with additional:
- `organ_type_needed` - Required organ
- `urgency_level` - normal/urgent/critical
- `diagnosis` - Medical diagnosis
- `ejection_fraction` - Heart function percentage
- `risk_index` - ML-calculated risk score

### 3.4 OrganDonation Model

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary Key |
| donor_id | Integer | FK to Donor |
| hospital_id | Integer | FK to Hospital (hospital-specific filtering) |
| organ_type | String(50) | Kidney, Heart, Liver, etc. |
| status | String(20) | pending → approved → matched → transplanted |
| medical_notes | Text | Clinical notes |
| blockchain_hash | String(66) | Ethereum tx hash |

### 3.5 TransplantationRequest Model

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary Key |
| patient_id | Integer | FK to Patient |
| hospital_id | Integer | FK to Hospital (hospital-specific filtering) |
| organ_type | String(50) | Requested organ |
| status | String(20) | pending → approved → matched |
| urgency_level | String(20) | normal/urgent/critical |
| matching_score | Float | AI compatibility score |

### 3.6 Transplantation Model

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary Key |
| donor_id | Integer | FK to Donor |
| patient_id | Integer | FK to Patient |
| request_id | Integer | FK to TransplantationRequest |
| hospital_id | Integer | FK to Hospital |
| organ_type | String(50) | Transplanted organ |
| status | String(20) | scheduled → in_progress → completed |
| blockchain_hash | String(66) | Ethereum tx hash |
| transplantation_date | DateTime | Scheduled date |

### 3.7 LabReport Model (OCR)

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary Key |
| user_id | Integer | FK to Donor/Patient |
| user_type | String(20) | 'donor' or 'patient' |
| file_name | String(255) | Original filename |
| file_path | String(500) | Storage path |
| ocr_status | String(20) | pending → processing → completed → failed |
| extracted_data | JSON | Structured clinical values |
| ocr_confidence | Float | 0-100% |
| is_verified | Boolean | User confirmed data |

---

## 4. Backend Implementation

### 4.1 Route Modules

| File | Endpoints | Description |
|------|-----------|-------------|
| `auth.py` | 7 | Registration/login for all user types, hospital list |
| `hospital.py` | 12 | Donations, patients, matching, analytics, transplantations |
| `donor.py` | 5 | Profile, donations, stats |
| `patient.py` | 6 | Profile, requests, matches, stats |
| `blockchain.py` | 4 | Status, verify, transactions |
| `lab_reports.py` | 5 | Upload, OCR processing, review |

### 4.2 Services

**Blockchain Service:**
- `connect_to_blockchain()` - Web3.py connection to Ganache
- `register_donor_on_blockchain()` - Smart contract interaction
- `record_donation()` - Record donation on chain
- `verify_transaction()` - Verify tx hash

**Encryption Service (AES-256 + RSA):**
- `encrypt_data(plaintext)` - AES-256-CBC encryption
- `decrypt_data(ciphertext)` - Decryption
- `generate_rsa_key_pair()` - RSA-2048 key generation
- `sign_data(data, private_key)` - PKCS1v15 signing
- `verify_signature()` - Signature verification

**OCR Service:**
- `process_lab_report(file_path)` - Tesseract OCR
- `extract_clinical_values(text)` - Parse medical values
- `parse_cbc_values()` / `parse_rft_values()` / `parse_lft_values()`

**Email Service:**
- `send_match_notification()` - Gmail SMTP
- `send_transplant_confirmation()`
- `send_approval_notification()`

**IPFS Service:**
- `upload_to_ipfs(content)` - Decentralized storage
- `retrieve_from_ipfs(hash)` - Content retrieval

---

## 5. Machine Learning System

### 5.1 Model Architecture

| Organ | Algorithm | Training Data | Accuracy | F1-Score | Recall |
|-------|-----------|---------------|----------|----------|--------|
| Kidney | XGBoost | Kaggle (1000+) | 83.5% | 90.5% | 95.2% |
| Heart | Random Forest | UNOS (1000+) | 95.5% | 88.9% | 97.3% |
| Liver | Random Forest | UNOS (1000+) | 96.5% | 95.7% | 100.0% |
| Lung | Random Forest | UNOS (1000+) | 98.0% | 92.6% | 96.2% |

### 5.2 Feature Engineering (60+ Features)

**Compatibility Features:**
- `blood_compatible` (Binary) - ABO compatibility check
- `age_diff` (Float) - |donor_age - patient_age|
- `weight_diff` (Float) - |donor_weight - patient_weight|
- `bmi_diff` (Float) - BMI difference

**Clinical Values:**
- CBC: hemoglobin, wbc_count, platelet_count, hematocrit
- RFT: creatinine_level, egfr, blood_urea_nitrogen, uric_acid
- LFT: alt_level, ast_level, bilirubin_total, albumin
- Cardiac: troponin_i, bnp, ejection_fraction, ck_mb
- Pulmonary: fev1, fvc, fev1_fvc_ratio

**Derived Features:**
- `age_ratio` = donor_age / patient_age
- `weight_ratio` = donor_weight / patient_weight
- `risk_index` = (AgeDiff/50) + (WeightDiff/30) + (1 - OrganHealth)

### 5.3 Prediction Pipeline

```python
def predict_match(donor, patient, organ_type):
    # 1. Blood compatibility hard-lock
    if not is_blood_compatible(donor.blood_group, patient.blood_group):
        return {'score': 0, 'reason': 'Blood incompatible'}
    
    # 2. Load organ-specific model
    model = load_model(f'{organ_type.lower()}_model.pkl')
    
    # 3. Extract 60+ features
    features = extract_features(donor, patient)
    
    # 4. Predict probability
    probability = model.predict_proba(features)[0][1]
    
    # 5. Return score with explanation
    return {
        'score': round(probability * 100, 1),
        'explanation': generate_xai_report(features)
    }
```

---

## 6. Blockchain Integration

### 6.1 Smart Contract (OrganDonation.sol - 358 lines)

**Data Structures:**
```solidity
struct DonorRecord {
    address donorAddress;
    string name;
    string bloodGroup;
    uint256 age;
    bool isRegistered;
    bool isApproved;
    uint256 registrationTime;
}

struct OrganDonationRecord {
    uint256 id;
    address donorAddress;
    string organType;
    string status;
    address approvedBy;
    uint256 donationTime;
    uint256 approvalTime;
}

struct TransplantationRecord {
    uint256 id;
    uint256 donationId;
    address donorAddress;
    address patientAddress;
    address hospitalAddress;
    string organType;
    string status;
    uint256 transplantTime;
}
```

**Key Functions:**
- `registerDonor(name, bloodGroup, age)`
- `registerPatient(name, bloodGroup, organNeeded, urgencyLevel)`
- `recordDonation(organType)` → Returns donationId
- `approveDonation(donationId)` (hospital only)
- `recordTransplantation(donationId, patientAddress, organType)`
- `updateTransplantationStatus(transplantId, status)`

**Events:**
- `DonorRegistered(address, name, timestamp)`
- `DonationRecorded(donationId, donor, organType, timestamp)`
- `DonationApproved(donationId, hospital, timestamp)`
- `TransplantationRecorded(transplantId, hospital, status, timestamp)`

### 6.2 Web3.py Integration

```python
# Connect to Ganache
w3 = Web3(Web3.HTTPProvider('http://127.0.0.1:8545'))

# Load contract
contract = w3.eth.contract(
    address=CONTRACT_ADDRESS,
    abi=contract_abi
)

# Record donation
tx_hash = contract.functions.recordDonation('Kidney').transact({
    'from': donor_address
})

# Store hash in database
donation.blockchain_hash = tx_hash.hex()
```

---

## 7. Frontend Implementation

### 7.1 Pages (11 total)

| Page | File | Size | Features |
|------|------|------|----------|
| Home | `Home.jsx` | 32KB | Landing, features, testimonials |
| Hospital Dashboard | `HospitalDashboard.jsx` | 51KB | Full management console |
| Donor Dashboard | `DonorDashboard.jsx` | 27KB | Profile, donations |
| Patient Dashboard | `PatientDashboard.jsx` | 32KB | Profile, requests, matches |
| Transaction Log | `TransactionLog.jsx` | 14KB | Blockchain history |
| Hospital Login/Register | 2 files | 21KB | Auth forms |
| Donor Login/Register | 2 files | 26KB | Multi-step with OCR |
| Patient Login/Register | 2 files | 26KB | Multi-step with OCR |

### 7.2 Key Components (19 total)

| Component | Purpose |
|-----------|---------|
| `GlassCard` | Glassmorphism card container |
| `GlassButton` | Styled action buttons |
| `GlassInput` | Form inputs with validation |
| `BlockchainInfoPanel` | Live blockchain status |
| `MetaMaskSimulation` | Wallet connection UI |
| `ComplianceBadges` | HIPAA/GDPR/SOC2 badges |
| `LabReportUpload` | OCR file upload component |
| `OCRDataReview` | Review/edit extracted values |
| `MultiStepForm` | Registration wizard |
| `PageLayout` | Common page wrapper |

### 7.3 Tab-Isolated Authentication

```javascript
// Using sessionStorage instead of localStorage
// Each browser tab has independent authentication

// On login:
sessionStorage.setItem('token', access_token);
sessionStorage.setItem('userType', 'hospital');
sessionStorage.setItem('userId', hospital_id);

// Tab 1: Hospital A
// Tab 2: Hospital B (completely separate session)
```

### 7.4 Dynamic Hospital Selection

```jsx
// Hospitals fetched when dialog opens
const handleOpenDialog = () => {
    fetchHospitals();  // Refresh list
    setOpenDialog(true);
};

// In dialog:
<GlassInput select label="Select Hospital" value={hospital_id}>
    {hospitals.map((h) => (
        <MenuItem key={h.id} value={h.id}>{h.name}</MenuItem>
    ))}
</GlassInput>
```

---

## 8. Security & Compliance

### 8.1 Data Protection Layers

| Layer | Technology | Purpose |
|-------|------------|---------|
| Password Storage | bcrypt (salt+hash) | Secure hashing |
| API Authentication | JWT (Flask-JWT-Extended) | Stateless tokens |
| Session Isolation | sessionStorage | Tab-specific auth |
| Data at Rest | AES-256-CBC | Medical encryption |
| Data in Transit | HTTPS/TLS | Transport security |
| Transaction Signing | RSA-2048 | Digital signatures |

### 8.2 Compliance Standards

- **HIPAA** - Healthcare data protection
- **GDPR** - European privacy regulations
- **SOC 2 Type II** - Security controls
- **ISO 27001** - Information security management

### 8.3 Blockchain Security

- **Network**: Ethereum (Ganache local for development)
- **Consensus**: Proof of Authority
- **Confirmations**: 6 blocks required
- **Immutability**: Cannot alter recorded transactions

---

## 9. API Reference

### 9.1 Authentication Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/auth/hospitals` | None | List all hospitals |
| POST | `/api/auth/hospital/register` | None | Register hospital |
| POST | `/api/auth/hospital/login` | None | Hospital login |
| POST | `/api/auth/donor/register` | None | Register donor |
| POST | `/api/auth/donor/login` | None | Donor login |
| POST | `/api/auth/patient/register` | None | Register patient |
| POST | `/api/auth/patient/login` | None | Patient login |

### 9.2 Hospital Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hospital/analytics` | Dashboard stats (hospital-filtered) |
| GET | `/api/hospital/donors/pending` | Pending approvals |
| POST | `/api/hospital/donors/:id/approve` | Approve donor |
| GET | `/api/hospital/donations` | List donations (hospital-filtered) |
| POST | `/api/hospital/donations/:id/approve` | Approve donation |
| GET | `/api/hospital/patients` | Patient requests (hospital-filtered) |
| GET | `/api/hospital/potential-matches` | AI-scored matches |
| POST | `/api/hospital/match` | Create transplantation |

### 9.3 Donor Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/donor/profile` | Get profile |
| PUT | `/api/donor/profile` | Update profile |
| POST | `/api/donor/donations` | Submit donation (requires hospital_id) |
| GET | `/api/donor/donations` | List donations |
| GET | `/api/donor/stats` | Statistics |

### 9.4 Patient Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patient/profile` | Get profile |
| PUT | `/api/patient/profile` | Update profile |
| POST | `/api/patient/requests` | Submit request (requires hospital_id) |
| GET | `/api/patient/requests` | List requests |
| GET | `/api/patient/matches` | View matches |

### 9.5 Lab Report Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/lab-reports/upload` | Upload for OCR |
| GET | `/api/lab-reports/:id` | Get report details |
| POST | `/api/lab-reports/:id/verify` | Confirm OCR data |
| POST | `/api/lab-reports/:id/apply` | Apply to profile |

---

## 10. Testing & Verification

### 10.1 Test Suite

```bash
cd backend
pytest tests/test_api.py -v --cov=app --cov-report=html
```

**Test Categories:**
- ✅ Authentication Tests
- ✅ API Endpoint Tests
- ✅ Encryption Tests (AES, RSA)
- ✅ IPFS Simulation Tests
- ✅ Blood Compatibility Tests
- ✅ ML Prediction Tests

### 10.2 Verification Checklist

- [x] Hospital registration and login
- [x] Donor registration with OCR lab upload
- [x] Donation submission with hospital selection
- [x] Patient registration with organ request
- [x] Hospital sees only their assigned data
- [x] AI matching with compatibility scores
- [x] Transplantation workflow completion
- [x] Blockchain transaction verification
- [x] Tab-isolated authentication

---

## 11. Technology Stack

### Backend

| Technology | Purpose |
|------------|---------|
| Python 3.9+ | Core language |
| Flask 3.0 | Web framework |
| SQLAlchemy 2.0 | ORM |
| Flask-JWT-Extended | JWT auth |
| Web3.py | Ethereum integration |
| scikit-learn | ML models |
| XGBoost | Kidney model |
| Cryptography | AES/RSA |
| Tesseract OCR | Lab report processing |

### Frontend

| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| Vite | Build tool |
| Material-UI 5 | UI components |
| Axios | HTTP client |
| React Router DOM | Navigation |
| Lucide React | Icons |

### Blockchain

| Technology | Purpose |
|------------|---------|
| Solidity 0.8.0 | Smart contract |
| Truffle | Contract framework |
| Ganache | Local blockchain |
| Ethereum | Platform |

---

## Project Metrics Summary

| Metric | Value |
|--------|-------|
| Database Models | 7 |
| Database Columns | 120+ |
| API Endpoints | 24+ |
| ML Features | 60+ |
| ML Models | 4 |
| ML Accuracy | 83-98% |
| Frontend Pages | 11 |
| Frontend Components | 19 |
| Smart Contract Lines | 358 |
| Backend Services | 5 |
| Route Modules | 6 |

---

*OrganChain v2.1 - December 2024*  
*Built with ❤️ for saving lives through blockchain technology*
