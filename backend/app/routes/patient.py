from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.models import Patient, TransplantationRequest, Transplantation, OrganDonation, Donor, Hospital
from datetime import datetime

patient_bp = Blueprint('patient', __name__)

@patient_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_patient_profile():
    """Get patient profile"""
    try:
        patient_id = get_jwt_identity()
        patient = Patient.query.get(patient_id)
        
        if not patient:
            return jsonify({'error': 'Patient not found'}), 404
        
        return jsonify({
            'id': patient.id,
            'username': patient.username,
            'name': patient.name,
            'blood_group': patient.blood_group,
            'organ_type_needed': patient.organ_type_needed,
            'age': patient.age,
            'gender': patient.gender,
            'address': patient.address,
            'mobile_number': patient.mobile_number,
            'medical_history': patient.medical_history,
            'urgency_level': patient.urgency_level,
            'blockchain_address': patient.blockchain_address,
            'created_at': patient.created_at.isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@patient_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_patient_profile():
    """Update patient profile"""
    try:
        patient_id = get_jwt_identity()
        patient = Patient.query.get(patient_id)
        
        if not patient:
            return jsonify({'error': 'Patient not found'}), 404
        
        data = request.get_json()
        
        if 'address' in data:
            patient.address = data['address']
        if 'mobile_number' in data:
            patient.mobile_number = data['mobile_number']
        if 'medical_history' in data:
            patient.medical_history = data['medical_history']
        if 'urgency_level' in data:
            patient.urgency_level = data['urgency_level']
        
        db.session.commit()
        
        return jsonify({'message': 'Profile updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@patient_bp.route('/requests', methods=['POST'])
@jwt_required()
def submit_request():
    """Submit a transplantation request"""
    try:
        patient_id = get_jwt_identity()
        patient = Patient.query.get(patient_id)
        
        if not patient:
            return jsonify({'error': 'Patient not found'}), 404
        
        data = request.get_json()
        
        organ_type = data.get('organ_type')
        hospital_id = data.get('hospital_id')
        urgency_level = data.get('urgency_level', 'normal')
        medical_notes = data.get('medical_notes', '')
        
        if not organ_type:
            return jsonify({'error': 'Organ type is required'}), 400
        
        if not hospital_id:
            return jsonify({'error': 'Hospital selection is required'}), 400
        
        # Verify hospital exists
        hospital = Hospital.query.get(hospital_id)
        if not hospital:
            return jsonify({'error': 'Selected hospital not found'}), 404
        
        request_obj = TransplantationRequest(
            patient_id=patient_id,
            hospital_id=hospital_id,
            organ_type=organ_type,
            status='pending',
            urgency_level=urgency_level,
            medical_notes=medical_notes
        )
        
        db.session.add(request_obj)
        db.session.commit()
        
        return jsonify({
            'message': 'Transplantation request submitted successfully',
            'request_id': request_obj.id,
            'organ_type': request_obj.organ_type,
            'urgency_level': request_obj.urgency_level,
            'status': request_obj.status
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@patient_bp.route('/requests', methods=['GET'])
@jwt_required()
def get_requests():
    """Get all transplantation requests by this patient"""
    try:
        patient_id = get_jwt_identity()
        requests = TransplantationRequest.query.filter_by(patient_id=patient_id).all()
        
        result = []
        for req in requests:
            hospital = Hospital.query.get(req.hospital_id) if req.hospital_id else None
            result.append({
                'id': req.id,
                'organ_type': req.organ_type,
                'status': req.status,
                'urgency_level': req.urgency_level,
                'medical_notes': req.medical_notes,
                'matching_score': req.matching_score,
                'hospital_id': req.hospital_id,
                'hospital_name': hospital.name if hospital else 'Not assigned',
                'created_at': req.created_at.isoformat(),
                'updated_at': req.updated_at.isoformat()
            })
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@patient_bp.route('/requests/<int:request_id>', methods=['GET'])
@jwt_required()
def get_request_details(request_id):
    """Get specific request details"""
    try:
        patient_id = get_jwt_identity()
        req = TransplantationRequest.query.filter_by(id=request_id, patient_id=patient_id).first()
        
        if not req:
            return jsonify({'error': 'Request not found'}), 404
        
        return jsonify({
            'id': req.id,
            'organ_type': req.organ_type,
            'status': req.status,
            'urgency_level': req.urgency_level,
            'medical_notes': req.medical_notes,
            'matching_score': req.matching_score,
            'created_at': req.created_at.isoformat(),
            'updated_at': req.updated_at.isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@patient_bp.route('/matches', methods=['GET'])
@jwt_required()
def get_matches():
    """Get matched donors for this patient"""
    try:
        patient_id = get_jwt_identity()
        
        # Get all transplantations for this patient
        transplants = Transplantation.query.filter_by(patient_id=patient_id).all()
        
        result = []
        for transplant in transplants:
            donor = Donor.query.get(transplant.donor_id)
            
            if donor:
                result.append({
                    'transplantation_id': transplant.id,
                    'donor_name': donor.name,
                    'donor_blood_group': donor.blood_group,
                    'donor_age': donor.age,
                    'organ_type': transplant.organ_type,
                    'status': transplant.status,
                    'transplantation_date': transplant.transplantation_date.isoformat() if transplant.transplantation_date else None,
                    'blockchain_hash': transplant.blockchain_hash,
                    'created_at': transplant.created_at.isoformat()
                })
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@patient_bp.route('/blockchain/<int:transplant_id>', methods=['GET'])
@jwt_required()
def get_blockchain_proof(transplant_id):
    """Get blockchain proof for a transplantation"""
    try:
        patient_id = get_jwt_identity()
        transplant = Transplantation.query.filter_by(id=transplant_id, patient_id=patient_id).first()
        
        if not transplant:
            return jsonify({'error': 'Transplantation not found'}), 404
        
        if not transplant.blockchain_hash:
            return jsonify({'error': 'Transplantation not yet recorded on blockchain'}), 404
        
        donor = Donor.query.get(transplant.donor_id)
        
        return jsonify({
            'transplantation_id': transplant.id,
            'donor_name': donor.name if donor else 'Unknown',
            'organ_type': transplant.organ_type,
            'status': transplant.status,
            'blockchain_hash': transplant.blockchain_hash,
            'transplantation_date': transplant.transplantation_date.isoformat() if transplant.transplantation_date else None,
            'created_at': transplant.created_at.isoformat(),
            'message': 'This transplantation is permanently recorded on the blockchain'
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@patient_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_patient_stats():
    """Get patient statistics"""
    try:
        patient_id = get_jwt_identity()
        
        total_requests = TransplantationRequest.query.filter_by(patient_id=patient_id).count()
        pending_requests = TransplantationRequest.query.filter_by(patient_id=patient_id, status='pending').count()
        matched_requests = TransplantationRequest.query.filter_by(patient_id=patient_id, status='matched').count()
        
        total_transplants = Transplantation.query.filter_by(patient_id=patient_id).count()
        completed_transplants = Transplantation.query.filter_by(patient_id=patient_id, status='completed').count()
        
        return jsonify({
            'requests': {
                'total': total_requests,
                'pending': pending_requests,
                'matched': matched_requests
            },
            'transplantations': {
                'total': total_transplants,
                'completed': completed_transplants
            }
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
