from app import db
from datetime import datetime
import bcrypt

class Hospital(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    license_number = db.Column(db.String(50), unique=True, nullable=False)
    address = db.Column(db.String(200), nullable=False)
    phone_number = db.Column(db.String(15), nullable=False)
    specialization = db.Column(db.JSON, default=list)
    blockchain_address = db.Column(db.String(42))  # Ethereum address
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        self.password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    def check_password(self, password):
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))

class Donor(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    address = db.Column(db.String(200), nullable=False)
    gender = db.Column(db.String(10), nullable=False)
    mobile_number = db.Column(db.String(15), nullable=False)
    blood_group = db.Column(db.String(5), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    medical_history = db.Column(db.Text)
    
    # Physical measurements for ML
    height = db.Column(db.Float)  # cm
    weight = db.Column(db.Float)  # kg
    bmi = db.Column(db.Float)     # auto-calculated
    
    # Health conditions for ML
    smoking_history = db.Column(db.Boolean, default=False)
    has_hypertension = db.Column(db.Boolean, default=False)
    has_diabetes = db.Column(db.Boolean, default=False)
    has_kidney_disease = db.Column(db.Boolean, default=False)
    has_heart_disease = db.Column(db.Boolean, default=False)
    has_respiratory_disease = db.Column(db.Boolean, default=False)
    has_liver_disease = db.Column(db.Boolean, default=False)
    
    # Complete Blood Count (CBC)
    hemoglobin = db.Column(db.Float)  # g/dL
    wbc_count = db.Column(db.Float)   # /µL
    platelet_count = db.Column(db.Float)  # /µL
    hematocrit = db.Column(db.Float)  # %
    
    # Kidney Function Tests (RFT)
    creatinine_level = db.Column(db.Float)  # mg/dL
    blood_urea_nitrogen = db.Column(db.Float)  # mg/dL
    egfr = db.Column(db.Float)  # mL/min/1.73m²
    uric_acid = db.Column(db.Float)  # mg/dL
    
    # Liver Function Tests (LFT)
    alt_level = db.Column(db.Float)  # U/L (SGPT)
    ast_level = db.Column(db.Float)  # U/L (SGOT)
    bilirubin_total = db.Column(db.Float)  # mg/dL
    albumin = db.Column(db.Float)  # g/dL
    alkaline_phosphatase = db.Column(db.Float)  # U/L
    
    # Cardiac Markers (for heart donors)
    troponin_i = db.Column(db.Float)  # ng/mL
    bnp = db.Column(db.Float)  # pg/mL (B-type natriuretic peptide)
    ck_mb = db.Column(db.Float)  # ng/mL
    ldh = db.Column(db.Float)  # U/L (lactate dehydrogenase)
    
    # Pulmonary Function (for lung donors)
    fev1 = db.Column(db.Float)  # L (forced expiratory volume in 1 sec)
    fvc = db.Column(db.Float)  # L (forced vital capacity)
    fev1_fvc_ratio = db.Column(db.Float)  # %
    
    # Metabolic Panel
    glucose_fasting = db.Column(db.Float)  # mg/dL
    hba1c = db.Column(db.Float)  # %
    sodium = db.Column(db.Float)  # mEq/L
    potassium = db.Column(db.Float)  # mEq/L
    calcium = db.Column(db.Float)  # mg/dL
    
    # Lipid Profile
    total_cholesterol = db.Column(db.Float)  # mg/dL
    hdl_cholesterol = db.Column(db.Float)  # mg/dL
    ldl_cholesterol = db.Column(db.Float)  # mg/dL
    triglycerides = db.Column(db.Float)  # mg/dL
    
    # ML-specific fields
    organ_health_score = db.Column(db.Float, default=80.0)  # 0-100
    organs_to_donate = db.Column(db.JSON, default=list)     # List of organs
    medical_approval = db.Column(db.Boolean, default=False)
    
    is_approved = db.Column(db.Boolean, default=False)  # Hospital approval status
    blockchain_address = db.Column(db.String(42))  # Ethereum address
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        self.password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    def check_password(self, password):
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))

class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    blood_group = db.Column(db.String(5), nullable=False)
    organ_type_needed = db.Column(db.String(50), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    gender = db.Column(db.String(10), nullable=False)
    address = db.Column(db.String(200), nullable=False)
    mobile_number = db.Column(db.String(15), nullable=False)
    medical_history = db.Column(db.Text)
    urgency_level = db.Column(db.String(20), default='normal')  # normal, urgent, critical
    
    # Physical measurements for ML
    height = db.Column(db.Float)  # cm
    weight = db.Column(db.Float)  # kg
    bmi = db.Column(db.Float)     # auto-calculated
    
    # Medical diagnosis
    diagnosis = db.Column(db.String(200))
    
    # Health conditions for ML
    has_hypertension = db.Column(db.Boolean, default=False)
    has_diabetes = db.Column(db.Boolean, default=False)
    has_kidney_disease = db.Column(db.Boolean, default=False)
    has_heart_disease = db.Column(db.Boolean, default=False)
    has_respiratory_disease = db.Column(db.Boolean, default=False)
    has_liver_disease = db.Column(db.Boolean, default=False)
    
    # Complete Blood Count (CBC)
    hemoglobin = db.Column(db.Float)  # g/dL
    wbc_count = db.Column(db.Float)   # /µL
    platelet_count = db.Column(db.Float)  # /µL
    hematocrit = db.Column(db.Float)  # %
    
    # Kidney Function Tests (RFT)
    creatinine_level = db.Column(db.Float)  # mg/dL
    blood_urea_nitrogen = db.Column(db.Float)  # mg/dL
    egfr = db.Column(db.Float)  # mL/min/1.73m²
    uric_acid = db.Column(db.Float)  # mg/dL
    
    # Liver Function Tests (LFT)
    alt_level = db.Column(db.Float)  # U/L (SGPT)
    ast_level = db.Column(db.Float)  # U/L (SGOT)
    bilirubin_total = db.Column(db.Float)  # mg/dL
    albumin = db.Column(db.Float)  # g/dL
    alkaline_phosphatase = db.Column(db.Float)  # U/L
    
    # Cardiac Markers
    troponin_i = db.Column(db.Float)  # ng/mL
    bnp = db.Column(db.Float)  # pg/mL
    ck_mb = db.Column(db.Float)  # ng/mL
    ldh = db.Column(db.Float)  # U/L
    ejection_fraction = db.Column(db.Float)  # Heart function (%)
    
    # Pulmonary Function
    fev1 = db.Column(db.Float)  # L
    fvc = db.Column(db.Float)  # L
    fev1_fvc_ratio = db.Column(db.Float)  # %
    
    # Metabolic Panel
    glucose_fasting = db.Column(db.Float)  # mg/dL
    hba1c = db.Column(db.Float)  # %
    sodium = db.Column(db.Float)  # mEq/L
    potassium = db.Column(db.Float)  # mEq/L
    calcium = db.Column(db.Float)  # mg/dL
    
    # Lipid Profile
    total_cholesterol = db.Column(db.Float)  # mg/dL
    hdl_cholesterol = db.Column(db.Float)  # mg/dL
    ldl_cholesterol = db.Column(db.Float)  # mg/dL
    triglycerides = db.Column(db.Float)  # mg/dL
    
    # ML-calculated field
    risk_index = db.Column(db.Float)  # Auto-calculated based on conditions
    
    blockchain_address = db.Column(db.String(42))  # Ethereum address
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        self.password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    def check_password(self, password):
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))

class OrganDonation(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    donor_id = db.Column(db.Integer, db.ForeignKey('donor.id'), nullable=False)
    hospital_id = db.Column(db.Integer, db.ForeignKey('hospital.id'), nullable=True)  # Selected hospital for this donation
    organ_type = db.Column(db.String(50), nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, approved, rejected, matched, transplanted
    medical_notes = db.Column(db.Text)
    blockchain_hash = db.Column(db.String(66))  # Ethereum transaction hash
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    donor = db.relationship('Donor', backref=db.backref('donations', lazy=True))
    hospital = db.relationship('Hospital', backref=db.backref('organ_donations', lazy=True))

class TransplantationRequest(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id'), nullable=False)
    hospital_id = db.Column(db.Integer, db.ForeignKey('hospital.id'), nullable=True)  # Selected hospital for this request
    organ_type = db.Column(db.String(50), nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, approved, rejected, matched
    urgency_level = db.Column(db.String(20), default='normal')  # normal, urgent, critical
    medical_notes = db.Column(db.Text)
    matching_score = db.Column(db.Float, default=0.0)  # Compatibility score for matching
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    patient = db.relationship('Patient', backref=db.backref('transplant_requests', lazy=True))
    hospital = db.relationship('Hospital', backref=db.backref('patient_requests', lazy=True))

class Transplantation(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    donor_id = db.Column(db.Integer, db.ForeignKey('donor.id'), nullable=False)
    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id'), nullable=False)
    request_id = db.Column(db.Integer, db.ForeignKey('transplantation_request.id'), nullable=True)
    hospital_id = db.Column(db.Integer, db.ForeignKey('hospital.id'), nullable=False)
    organ_type = db.Column(db.String(50), nullable=False)
    status = db.Column(db.String(20), default='scheduled')  # scheduled, in_progress, completed, cancelled
    medical_notes = db.Column(db.Text)
    blockchain_hash = db.Column(db.String(66))  # Ethereum transaction hash
    transplantation_date = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    donor = db.relationship('Donor', backref=db.backref('transplantations', lazy=True))
    patient = db.relationship('Patient', backref=db.backref('transplantations', lazy=True))
    request = db.relationship('TransplantationRequest', backref=db.backref('transplantation', uselist=False))
    hospital = db.relationship('Hospital', backref=db.backref('transplantations', lazy=True))

class LabReport(db.Model):
    """Model for storing uploaded lab reports and OCR extracted data"""
    id = db.Column(db.Integer, primary_key=True)
    
    # User association (can be 0 for temp during registration)
    user_id = db.Column(db.Integer, nullable=True, default=0)
    user_type = db.Column(db.String(20), nullable=False)  # 'donor' or 'patient'
    
    # File information
    file_name = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    file_type = db.Column(db.String(10), nullable=False)  # pdf, jpg, png
    file_size = db.Column(db.Integer)  # bytes
    
    # OCR Processing
    ocr_status = db.Column(db.String(20), default='pending')  # pending, processing, completed, failed
    extracted_text = db.Column(db.Text)  # raw OCR text
    extracted_data = db.Column(db.JSON)  # structured clinical values
    ocr_confidence = db.Column(db.Float)  # 0-100
    ocr_error = db.Column(db.Text)  # error message if OCR failed
    
    # Metadata
    test_type = db.Column(db.String(100))  # CBC, LFT, RFT, Cardiac Panel, Lipid Profile, etc.
    test_date = db.Column(db.Date)
    lab_name = db.Column(db.String(200))
    
    # Verification
    is_verified = db.Column(db.Boolean, default=False)  # user confirmed OCR data
    verified_at = db.Column(db.DateTime)
    verification_notes = db.Column(db.Text)  # user's corrections/notes
    
    # Timestamps
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
    processed_at = db.Column(db.DateTime)
    
    def to_dict(self):
        """Convert model to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_type': self.user_type,
            'file_name': self.file_name,
            'file_type': self.file_type,
            'file_size': self.file_size,
            'ocr_status': self.ocr_status,
            'extracted_data': self.extracted_data,
            'ocr_confidence': self.ocr_confidence,
            'test_type': self.test_type,
            'test_date': self.test_date.isoformat() if self.test_date else None,
            'lab_name': self.lab_name,
            'is_verified': self.is_verified,
            'verified_at': self.verified_at.isoformat() if self.verified_at else None,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'processed_at': self.processed_at.isoformat() if self.processed_at else None
        }
