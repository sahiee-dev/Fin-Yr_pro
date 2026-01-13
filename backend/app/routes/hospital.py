from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.models import Hospital, OrganDonation, Patient, Transplantation, TransplantationRequest, Donor
from datetime import datetime
from sqlalchemy import func
import hashlib
import json
from app.ml import predictor

hospital_bp = Blueprint('hospital', __name__)

@hospital_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_hospital_profile():
    """Get hospital profile"""
    try:
        hospital_id = get_jwt_identity()
        hospital = Hospital.query.get(hospital_id)
        
        if not hospital:
            return jsonify({'error': 'Hospital not found'}), 404
        
        return jsonify({
            'id': hospital.id,
            'name': hospital.name,
            'email': hospital.email,
            'license_number': hospital.license_number,
            'address': hospital.address,
            'phone_number': hospital.phone_number,
            'specialization': hospital.specialization,
            'blockchain_address': hospital.blockchain_address,
            'created_at': hospital.created_at.isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_hospital_profile():
    """Update hospital profile"""
    try:
        hospital_id = get_jwt_identity()
        hospital = Hospital.query.get(hospital_id)
        
        if not hospital:
            return jsonify({'error': 'Hospital not found'}), 404
        
        data = request.get_json()
        
        if 'address' in data:
            hospital.address = data['address']
        if 'phone_number' in data:
            hospital.phone_number = data['phone_number']
        if 'specialization' in data:
            hospital.specialization = data['specialization']
        
        db.session.commit()
        
        return jsonify({'message': 'Profile updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/donations', methods=['GET'])
@jwt_required()
def get_donations():
    """Get all organ donations assigned to this hospital (filterable by status)"""
    try:
        hospital_id = get_jwt_identity()
        status = request.args.get('status', 'pending')
        donations = OrganDonation.query.filter_by(status=status, hospital_id=hospital_id).all()
        
        result = []
        for donation in donations:
            donor = Donor.query.get(donation.donor_id)
            result.append({
                'id': donation.id,
                'donor_id': donation.donor_id,
                'donor_name': donor.name if donor else 'Unknown',
                'donor_blood_group': donor.blood_group if donor else 'Unknown',
                'donor_age': donor.age if donor else 0,
                'organ_type': donation.organ_type,
                'status': donation.status,
                'medical_notes': donation.medical_notes,
                'blockchain_hash': donation.blockchain_hash,
                'created_at': donation.created_at.isoformat()
            })
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/donations/<int:donation_id>/approve', methods=['POST'])
@jwt_required()
def approve_donation(donation_id):
    """Approve an organ donation"""
    try:
        donation = OrganDonation.query.get(donation_id)
        
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        if donation.status != 'pending':
            return jsonify({'error': 'Donation already processed'}), 400
        
        donation.status = 'approved'
        donation.updated_at = datetime.utcnow()
        
        # Generate blockchain hash for the donation
        donor = Donor.query.get(donation.donor_id)
        if donor:
            donor.is_approved = True
            # Create blockchain hash
            hash_data = {
                'donor_id': donor.id,
                'donor_name': donor.name,
                'blood_group': donor.blood_group,
                'organ_type': donation.organ_type,
                'timestamp': donation.updated_at.isoformat(),
                'action': 'donation_approved'
            }
            hash_string = json.dumps(hash_data, sort_keys=True)
            donation.blockchain_hash = '0x' + hashlib.sha256(hash_string.encode()).hexdigest()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Donation approved successfully',
            'donation_id': donation.id,
            'status': donation.status
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/donations/<int:donation_id>/reject', methods=['POST'])
@jwt_required()
def reject_donation(donation_id):
    """Reject an organ donation"""
    try:
        data = request.get_json()
        reason = data.get('reason', '')
        
        donation = OrganDonation.query.get(donation_id)
        
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        if donation.status != 'pending':
            return jsonify({'error': 'Donation already processed'}), 400
        
        donation.status = 'rejected'
        donation.medical_notes = f"Rejected: {reason}"
        donation.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Donation rejected',
            'donation_id': donation.id,
            'status': donation.status
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/patients', methods=['GET'])
@jwt_required()
def get_patients():
    """Get all patients with transplantation requests assigned to this hospital"""
    try:
        hospital_id = get_jwt_identity()
        requests = TransplantationRequest.query.filter_by(status='pending', hospital_id=hospital_id).all()
        
        result = []
        for req in requests:
            patient = Patient.query.get(req.patient_id)
            if patient:
                result.append({
                    'request_id': req.id,
                    'patient_id': patient.id,
                    'patient_name': patient.name,
                    'blood_group': patient.blood_group,
                    'organ_needed': req.organ_type,
                    'age': patient.age,
                    'gender': patient.gender,
                    'urgency_level': req.urgency_level,
                    'medical_notes': req.medical_notes,
                    'matching_score': req.matching_score,
                    'created_at': req.created_at.isoformat()
                })
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/match', methods=['POST'])
@jwt_required()
def match_organ():
    """Match a donor organ with a patient"""
    try:
        hospital_id = get_jwt_identity()
        data = request.get_json()
        
        donation_id = data.get('donation_id')
        patient_id = data.get('patient_id')
        request_id = data.get('request_id')
        
        donation = OrganDonation.query.get(donation_id)
        patient = Patient.query.get(patient_id)
        
        if not donation or not patient:
            return jsonify({'error': 'Donation or patient not found'}), 404
        
        if donation.status != 'approved':
            return jsonify({'error': 'Donation not approved'}), 400
        
        # Update donation status
        donation.status = 'matched'
        
        # Update request status if provided
        if request_id:
            req = TransplantationRequest.query.get(request_id)
            if req:
                req.status = 'matched'
        
        # Create transplantation record
        transplant = Transplantation(
            donor_id=donation.donor_id,
            patient_id=patient_id,
            request_id=request_id,
            hospital_id=hospital_id,
            organ_type=donation.organ_type,
            status='scheduled',
            transplantation_date=datetime.utcnow()
        )
        
        # Generate blockchain hash for transplantation
        donor = Donor.query.get(donation.donor_id)
        hash_data = {
            'donor_id': donation.donor_id,
            'donor_name': donor.name if donor else 'Unknown',
            'patient_id': patient_id,
            'patient_name': patient.name,
            'hospital_id': hospital_id,
            'organ_type': donation.organ_type,
            'timestamp': transplant.transplantation_date.isoformat(),
            'action': 'transplantation_matched'
        }
        hash_string = json.dumps(hash_data, sort_keys=True)
        transplant.blockchain_hash = '0x' + hashlib.sha256(hash_string.encode()).hexdigest()
        
        db.session.add(transplant)
        db.session.commit()
        
        return jsonify({
            'message': 'Organ matched successfully',
            'transplantation_id': transplant.id,
            'donation_id': donation.id,
            'patient_id': patient_id
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/transplantations', methods=['GET'])
@jwt_required()
def get_transplantations():
    """Get all transplantations managed by this hospital"""
    try:
        hospital_id = get_jwt_identity()
        transplants = Transplantation.query.filter_by(hospital_id=hospital_id).all()
        
        result = []
        for transplant in transplants:
            donor = Donor.query.get(transplant.donor_id)
            patient = Patient.query.get(transplant.patient_id)
            
            result.append({
                'id': transplant.id,
                'donor_name': donor.name if donor else 'Unknown',
                'patient_name': patient.name if patient else 'Unknown',
                'organ_type': transplant.organ_type,
                'status': transplant.status,
                'medical_notes': transplant.medical_notes,
                'blockchain_hash': transplant.blockchain_hash,
                'transplantation_date': transplant.transplantation_date.isoformat() if transplant.transplantation_date else None,
                'created_at': transplant.created_at.isoformat()
            })
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/transplantations/<int:transplant_id>', methods=['PUT'])
@jwt_required()
def update_transplantation(transplant_id):
    """Update transplantation status"""
    try:
        hospital_id = get_jwt_identity()
        data = request.get_json()
        
        transplant = Transplantation.query.get(transplant_id)
        
        if not transplant:
            return jsonify({'error': 'Transplantation not found'}), 404
        
        if transplant.hospital_id != hospital_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        if 'status' in data:
            transplant.status = data['status']
        if 'medical_notes' in data:
            transplant.medical_notes = data['medical_notes']
        
        transplant.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Transplantation updated successfully',
            'transplantation_id': transplant.id,
            'status': transplant.status
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/analytics', methods=['GET'])
@jwt_required()
def get_analytics():
    """Get hospital analytics"""
    try:
        hospital_id = get_jwt_identity()
        
        # Count donations by status (for this hospital only)
        pending_donations = OrganDonation.query.filter_by(status='pending', hospital_id=hospital_id).count()
        approved_donations = OrganDonation.query.filter_by(status='approved', hospital_id=hospital_id).count()
        matched_donations = OrganDonation.query.filter_by(status='matched', hospital_id=hospital_id).count()
        
        # Count transplantations by status
        total_transplants = Transplantation.query.filter_by(hospital_id=hospital_id).count()
        completed_transplants = Transplantation.query.filter_by(
            hospital_id=hospital_id,
            status='completed'
        ).count()
        
        # Count pending patient requests (for this hospital only)
        pending_requests = TransplantationRequest.query.filter_by(status='pending', hospital_id=hospital_id).count()
        
        return jsonify({
            'donations': {
                'pending': pending_donations,
                'approved': approved_donations,
                'matched': matched_donations
            },
            'transplantations': {
                'total': total_transplants,
                'completed': completed_transplants
            },
            'patient_requests': {
                'pending': pending_requests
            }
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/donors/pending', methods=['GET'])
@jwt_required()
def get_pending_donors():
    """Get all donors pending approval"""
    try:
        donors = Donor.query.filter_by(is_approved=False).all()
        
        result = []
        for donor in donors:
            result.append({
                'id': donor.id,
                'name': donor.name,
                'username': donor.username,
                'blood_group': donor.blood_group,
                'age': donor.age,
                'gender': donor.gender,
                'mobile_number': donor.mobile_number,
                'address': donor.address,
                'medical_history': donor.medical_history,
                'created_at': donor.created_at.isoformat()
            })
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/donors/<int:donor_id>/approve', methods=['POST'])
@jwt_required()
def approve_donor(donor_id):
    """Approve a donor"""
    try:
        donor = Donor.query.get(donor_id)
        
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        
        if donor.is_approved:
            return jsonify({'error': 'Donor already approved'}), 400
        
        donor.is_approved = True
        
        # Generate blockchain address for donor
        hash_data = {
            'donor_id': donor.id,
            'name': donor.name,
            'blood_group': donor.blood_group,
            'timestamp': datetime.utcnow().isoformat()
        }
        hash_string = json.dumps(hash_data, sort_keys=True)
        donor.blockchain_address = '0x' + hashlib.sha256(hash_string.encode()).hexdigest()[:40]
        
        db.session.commit()
        
        return jsonify({
            'message': 'Donor approved successfully',
            'donor_id': donor.id,
            'donor_name': donor.name
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@hospital_bp.route('/donors/approved', methods=['GET'])
@jwt_required()
def get_approved_donors():
    """Get all approved donors with their donations"""
    try:
        donors = Donor.query.filter_by(is_approved=True).all()
        
        result = []
        for donor in donors:
            # Get donor's approved donations
            donations = OrganDonation.query.filter_by(
                donor_id=donor.id,
                status='approved'
            ).all()
            
            if donations:  # Only include donors with approved donations
                result.append({
                    'id': donor.id,
                    'name': donor.name,
                    'blood_group': donor.blood_group,
                    'age': donor.age,
                    'gender': donor.gender,
                    'mobile_number': donor.mobile_number,
                    'address': donor.address,
                    'medical_history': donor.medical_history,
                    'blockchain_address': donor.blockchain_address,
                    'available_organs': [d.organ_type for d in donations],
                    'donation_count': len(donations)
                })
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@hospital_bp.route('/potential-matches', methods=['GET'])
@jwt_required()
def get_potential_matches():
    """Get AI-scored potential matches for this hospital only"""
    try:
        hospital_id = get_jwt_identity()
        
        # Get all pending requests assigned to this hospital
        patient_requests = TransplantationRequest.query.filter_by(status='pending', hospital_id=hospital_id).all()
        
        # Get available donors (approved) assigned to this hospital
        available_donations = OrganDonation.query.filter_by(status='approved', hospital_id=hospital_id).all()
        
        matches = []
        
        for req in patient_requests:
            patient = Patient.query.get(req.patient_id)
            if not patient: continue
            
            for donation in available_donations:
                # Basic filter: Organ Type must match
                if req.organ_type.lower() != donation.organ_type.lower():
                    continue
                    
                donor = Donor.query.get(donation.donor_id)
                if not donor: continue
                
                # Prepare data for AI - use actual weight if available, else default
                donor_data = {
                    'donor_name': donor.name,
                    'age': donor.age,
                    'weight': donor.weight if donor.weight else 75.0,
                    'height': donor.height if donor.height else 170.0,
                    'blood_group': donor.blood_group,
                    'organ_type': donation.organ_type,
                    'organ_health_score': donor.organ_health_score if donor.organ_health_score else 80.0,
                    'medical_approval': donor.medical_approval if donor.medical_approval else False,
                    'has_hypertension': donor.has_hypertension if donor.has_hypertension else False,
                    'has_diabetes': donor.has_diabetes if donor.has_diabetes else False,
                    'has_kidney_disease': donor.has_kidney_disease if donor.has_kidney_disease else False,
                    'has_heart_disease': donor.has_heart_disease if donor.has_heart_disease else False
                }
                
                patient_data = {
                    'patient_name': patient.name,
                    'age': patient.age,
                    'weight': patient.weight if patient.weight else 70.0,
                    'height': patient.height if patient.height else 165.0,
                    'blood_group': patient.blood_group,
                    'urgency_level': req.urgency_level if hasattr(req, 'urgency_level') and req.urgency_level else 'normal',
                    'diagnosis_severity': 2,  # Default medium severity
                    'survival_chance': 85  # Default
                }
                
                # Predict compatibility using ML
                try:
                    ai_score = predictor.predict_match_score(donor_data, patient_data)
                    explanation = predictor.get_match_explanation(donor_data, patient_data)
                except Exception as e:
                    print(f"Prediction error for {donor.name}->{patient.name}: {e}")
                    ai_score = 0
                    explanation = {'score_category': 'Error'}
                
                matches.append({
                    'patient_id': patient.id,
                    'patient_name': patient.name,
                    'patient_blood': patient.blood_group,
                    'donor_id': donor.id,
                    'donor_name': donor.name,
                    'donor_blood': donor.blood_group,
                    'organ_type': donation.organ_type,
                    'compatibility_score': round(ai_score, 1),  # Frontend expects this field name
                    'explanation': explanation,
                    'donation_id': donation.id,
                    'request_id': req.id
                })
        
        # Sort by compatibility score (Descending)
        matches.sort(key=lambda x: x['compatibility_score'], reverse=True)
        
        # Return with 'matches' key that frontend expects
        return jsonify({'matches': matches}), 200
        
    except Exception as e:
        print(f"Error in potential-matches: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'matches': [], 'error': str(e)}), 200  # Return 200 with empty matches instead of 500
