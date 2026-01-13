"""
Lab Reports API Routes
Handles file upload, OCR processing, and data verification for lab reports
"""

from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from app import db
from app.models.models import LabReport, Donor, Patient
from app.services.ocr_service import ocr_service
from datetime import datetime
import os
import json

lab_reports_bp = Blueprint('lab_reports', __name__)

# Configuration
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
ALLOWED_EXTENSIONS = {'pdf', 'png', 'jpg', 'jpeg', 'tiff'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

# Ensure upload directories exist
os.makedirs(os.path.join(UPLOAD_FOLDER, 'donors'), exist_ok=True)
os.makedirs(os.path.join(UPLOAD_FOLDER, 'patients'), exist_ok=True)


def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@lab_reports_bp.route('/upload', methods=['POST'])
@jwt_required(optional=True)
def upload_lab_report():
    """
    Upload a lab report file
    
    Expected form data:
    - file: The lab report file (PDF/image)
    - user_type: 'donor' or 'patient'
    - user_id: ID of the donor or patient (optional during registration, use 'temp')
    """
    try:
        # Check if file is in request
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': f'File type not allowed. Allowed types: {", ".join(ALLOWED_EXTENSIONS)}'}), 400
        
        # Get user info
        user_type = request.form.get('user_type')  # 'donor' or 'patient'
        user_id = request.form.get('user_id', 'temp')  # Allow 'temp' for registration flow
        
        print(f"DEBUG: Received upload request - user_type={user_type}, user_id={user_id}")
        
        if not user_type or user_type not in ['donor', 'patient']:
            error_msg = f'Invalid or missing user_type: {user_type}'
            print(f"ERROR: {error_msg}")
            return jsonify({'error': error_msg}), 400
        
        # Only verify user exists if not temporary
        if user_id != 'temp':
            if user_type == 'donor':
                user = Donor.query.get(user_id)
            else:
                user = Patient.query.get(user_id)
            
            if not user:
                return jsonify({'error': f'{user_type.capitalize()} not found'}), 404
        
        # Secure filename and generate unique name
        original_filename = secure_filename(file.filename)
        file_extension = original_filename.rsplit('.', 1)[1].lower()
        unique_filename = f"{user_type}_{user_id}_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.{file_extension}"
        
        # Save file
        user_upload_dir = os.path.join(UPLOAD_FOLDER, f'{user_type}s')
        file_path = os.path.join(user_upload_dir, unique_filename)
        file.save(file_path)
        
        # Get file size
        file_size = os.path.getsize(file_path)
        
        # Create lab report record
        lab_report = LabReport(
            user_id=user_id if user_id != 'temp' else 0,  # Use 0 for temp
            user_type=user_type,
            file_name=original_filename,
            file_path=file_path,
            file_type=file_extension,
            file_size=file_size,
            ocr_status='pending'
        )
        
        db.session.add(lab_report)
        db.session.commit()
        
        # Trigger OCR processing asynchronously (for now, process synchronously)
        try:
            lab_report.ocr_status = 'processing'
            db.session.commit()
            
            # Process with OCR
            ocr_result = ocr_service.process_lab_report(file_path)
            
            if ocr_result['success']:
                # Extract test date if available
                test_date_str = ocr_result.get('test_date')
                test_date = None
                if test_date_str:
                    try:
                        # Try to parse date (you may need to handle different formats)
                        from dateutil import parser
                        test_date = parser.parse(test_date_str).date()
                    except:
                        pass
                
                # Update lab report with OCR results
                lab_report.extracted_text = ocr_result.get('raw_text', '')
                lab_report.extracted_data = ocr_result.get('clinical_values', {})
                lab_report.ocr_confidence = ocr_result.get('ocr_confidence', 0)
                lab_report.test_type = ocr_result.get('test_type', '')
                lab_report.test_date = test_date
                lab_report.ocr_status = 'completed'
                lab_report.processed_at = datetime.utcnow()
            else:
                lab_report.ocr_status = 'failed'
                lab_report.ocr_error = ocr_result.get('error', 'Unknown error')
            
            db.session.commit()
            
        except Exception as e:
            lab_report.ocr_status = 'failed'
            lab_report.ocr_error = str(e)
            db.session.commit()
        
        return jsonify({
            'message': 'File uploaded successfully',
            'lab_report': lab_report.to_dict()
        }), 201
        
    except Exception as e:
        print(f"UPLOAD ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@lab_reports_bp.route('/<int:report_id>', methods=['GET'])
@jwt_required()
def get_lab_report(report_id):
    """Get lab report details"""
    try:
        lab_report = LabReport.query.get(report_id)
        
        if not lab_report:
            return jsonify({'error': 'Lab report not found'}), 404
        
        return jsonify(lab_report.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@lab_reports_bp.route('/user/<user_type>/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_lab_reports(user_type, user_id):
    """Get all lab reports for a specific user"""
    try:
        if user_type not in ['donor', 'patient']:
            return jsonify({'error': 'Invalid user_type'}), 400
        
        lab_reports = LabReport.query.filter_by(
            user_id=user_id,
            user_type=user_type
        ).order_by(LabReport.uploaded_at.desc()).all()
        
        return jsonify({
            'lab_reports': [report.to_dict() for report in lab_reports]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@lab_reports_bp.route('/<int:report_id>/verify', methods=['POST'])
@jwt_required()
def verify_lab_report(report_id):
    """
    Verify and optionally correct OCR extracted data
    
    Expected JSON:
    {
        "extracted_data": {...},  // corrected clinical values
        "verification_notes": "..." // optional notes
    }
    """
    try:
        lab_report = LabReport.query.get(report_id)
        
        if not lab_report:
            return jsonify({'error': 'Lab report not found'}), 404
        
        data = request.get_json()
        
        # Update extracted data with user corrections
        if 'extracted_data' in data:
            lab_report.extracted_data = data['extracted_data']
        
        if 'verification_notes' in data:
            lab_report.verification_notes = data['verification_notes']
        
        # Mark as verified
        lab_report.is_verified = True
        lab_report.verified_at = datetime.utcnow()
        
        # Update donor/patient with clinical values
        try:
            update_user_clinical_values(lab_report)
        except Exception as e:
            print(f"Error updating clinical values: {e}")
        
        db.session.commit()
        
        return jsonify({
            'message': 'Lab report verified successfully',
            'lab_report': lab_report.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@lab_reports_bp.route('/<int:report_id>/download', methods=['GET'])
@jwt_required()
def download_lab_report(report_id):
    """Download the original lab report file"""
    try:
        lab_report = LabReport.query.get(report_id)
        
        if not lab_report:
            return jsonify({'error': 'Lab report not found'}), 404
        
        if not os.path.exists(lab_report.file_path):
            return jsonify({'error': 'File not found on server'}), 404
        
        return send_file(
            lab_report.file_path,
            as_attachment=True,
            download_name=lab_report.file_name
        )
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@lab_reports_bp.route('/<int:report_id>/reprocess', methods=['POST'])
@jwt_required()
def reprocess_lab_report(report_id):
    """Re-run OCR processing on a lab report"""
    try:
        lab_report = LabReport.query.get(report_id)
        
        if not lab_report:
            return jsonify({'error': 'Lab report not found'}), 404
        
        if not os.path.exists(lab_report.file_path):
            return jsonify({'error': 'File not found on server'}), 404
        
        # Reprocess with OCR
        lab_report.ocr_status = 'processing'
        db.session.commit()
        
        try:
            ocr_result = ocr_service.process_lab_report(lab_report.file_path)
            
            if ocr_result['success']:
                lab_report.extracted_text = ocr_result.get('raw_text', '')
                lab_report.extracted_data = ocr_result.get('clinical_values', {})
                lab_report.ocr_confidence = ocr_result.get('ocr_confidence', 0)
                lab_report.test_type = ocr_result.get('test_type', '')
                lab_report.ocr_status = 'completed'
                lab_report.processed_at = datetime.utcnow()
            else:
                lab_report.ocr_status = 'failed'
                lab_report.ocr_error = ocr_result.get('error', 'Unknown error')
            
            db.session.commit()
            
            return jsonify({
                'message': 'OCR reprocessing completed',
                'lab_report': lab_report.to_dict()
            }), 200
            
        except Exception as e:
            lab_report.ocr_status = 'failed'
            lab_report.ocr_error = str(e)
            db.session.commit()
            return jsonify({'error': f'OCR processing failed: {str(e)}'}), 500
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def update_user_clinical_values(lab_report):
    """
    Update donor/patient model with verified clinical values from lab report
    """
    if not lab_report.is_verified or not lab_report.extracted_data:
        return
    
    # Get user
    if lab_report.user_type == 'donor':
        user = Donor.query.get(lab_report.user_id)
    else:
        user = Patient.query.get(lab_report.user_id)
    
    if not user:
        return
    
    # Map OCR field names to model field names
    field_mapping = {
        'hemoglobin': 'hemoglobin',
        'wbc_count': 'wbc_count',
        'platelet_count': 'platelet_count',
        'hematocrit': 'hematocrit',
        'creatinine_level': 'creatinine_level',
        'blood_urea_nitrogen': 'blood_urea_nitrogen',
        'egfr': 'egfr',
        'uric_acid': 'uric_acid',
        'alt_level': 'alt_level',
        'ast_level': 'ast_level',
        'bilirubin_total': 'bilirubin_total',
        'albumin': 'albumin',
        'alkaline_phosphatase': 'alkaline_phosphatase',
        'troponin_i': 'troponin_i',
        'bnp': 'bnp',
        'ck_mb': 'ck_mb',
        'ldh': 'ldh',
        'fev1': 'fev1',
        'fvc': 'fvc',
        'fev1_fvc_ratio': 'fev1_fvc_ratio',
        'glucose_fasting': 'glucose_fasting',
        'hba1c': 'hba1c',
        'sodium': 'sodium',
        'potassium': 'potassium',
        'calcium': 'calcium',
        'total_cholesterol': 'total_cholesterol',
        'hdl_cholesterol': 'hdl_cholesterol',
        'ldl_cholesterol': 'ldl_cholesterol',
        'triglycerides': 'triglycerides',
    }
    
    # Update user with extracted clinical values
    for ocr_field, model_field in field_mapping.items():
        if ocr_field in lab_report.extracted_data:
            value_data = lab_report.extracted_data[ocr_field]
            if isinstance(value_data, dict) and 'value' in value_data:
                value = value_data['value']
            else:
                value = value_data
            
            # Set the value on the user model
            if hasattr(user, model_field):
                setattr(user, model_field, value)
    
    db.session.commit()
