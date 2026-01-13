class LabReport(db.Model):
    """Model for storing uploaded lab reports and OCR extracted data"""
    id = db.Column(db.Integer, primary_key=True)
    
    # User association
    user_id = db.Column(db.Integer, nullable=False)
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
