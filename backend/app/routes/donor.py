from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.models import Donor, OrganDonation, Hospital
from datetime import datetime

donor_bp = Blueprint('donor', __name__)

@donor_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_donor_profile():
    """Get donor profile"""
    try:
        donor_id = get_jwt_identity()
        donor = Donor.query.get(donor_id)
        
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        
        return jsonify({
            'id': donor.id,
            'username': donor.username,
            'name': donor.name,
            'address': donor.address,
            'gender': donor.gender,
            'mobile_number': donor.mobile_number,
            'blood_group': donor.blood_group,
            'age': donor.age,
            'medical_history': donor.medical_history,
            'is_approved': donor.is_approved,
            'blockchain_address': donor.blockchain_address,
            'created_at': donor.created_at.isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@donor_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_donor_profile():
    """Update donor profile"""
    try:
        donor_id = get_jwt_identity()
        donor = Donor.query.get(donor_id)
        
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        
        data = request.get_json()
        
        if 'address' in data:
            donor.address = data['address']
        if 'mobile_number' in data:
            donor.mobile_number = data['mobile_number']
        if 'medical_history' in data:
            donor.medical_history = data['medical_history']
        
        db.session.commit()
        
        return jsonify({'message': 'Profile updated successfully'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@donor_bp.route('/donations', methods=['POST'])
@jwt_required()
def submit_donation():
    """Submit an organ donation"""
    try:
        donor_id = get_jwt_identity()
        donor = Donor.query.get(donor_id)
        
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        
        data = request.get_json()
        
        organ_type = data.get('organ_type')
        hospital_id = data.get('hospital_id')
        medical_notes = data.get('medical_notes', '')
        
        if not organ_type:
            return jsonify({'error': 'Organ type is required'}), 400
        
        if not hospital_id:
            return jsonify({'error': 'Hospital selection is required'}), 400
        
        # Verify hospital exists
        hospital = Hospital.query.get(hospital_id)
        if not hospital:
            return jsonify({'error': 'Selected hospital not found'}), 404
        
        # Check existing donations of this organ type
        existing_donations = OrganDonation.query.filter_by(
            donor_id=donor_id,
            organ_type=organ_type
        ).count()
        
        # Enforce organ donation limits
        organ_type_lower = organ_type.lower()
        if organ_type_lower == 'kidney':
            # Kidney: maximum 2 donations (humans have 2 kidneys)
            if existing_donations >= 2:
                return jsonify({
                    'error': 'Kidney donation limit reached',
                    'message': 'You have already donated the maximum number of kidneys (2)'
                }), 400
        else:
            # All other organs: maximum 1 donation
            if existing_donations >= 1:
                return jsonify({
                    'error': f'{organ_type} already donated',
                    'message': f'You have already donated your {organ_type.lower()}. Each organ (except kidney) can only be donated once.'
                }), 400
        
        donation = OrganDonation(
            donor_id=donor_id,
            hospital_id=hospital_id,
            organ_type=organ_type,
            status='pending',
            medical_notes=medical_notes
        )
        
        db.session.add(donation)
        db.session.commit()
        
        return jsonify({
            'message': 'Donation submitted successfully',
            'donation_id': donation.id,
            'organ_type': donation.organ_type,
            'status': donation.status
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@donor_bp.route('/donations', methods=['GET'])
@jwt_required()
def get_donations():
    """Get all donations by this donor"""
    try:
        donor_id = get_jwt_identity()
        donations = OrganDonation.query.filter_by(donor_id=donor_id).all()
        
        result = []
        for donation in donations:
            hospital = Hospital.query.get(donation.hospital_id) if donation.hospital_id else None
            result.append({
                'id': donation.id,
                'organ_type': donation.organ_type,
                'status': donation.status,
                'medical_notes': donation.medical_notes,
                'blockchain_hash': donation.blockchain_hash,
                'hospital_id': donation.hospital_id,
                'hospital_name': hospital.name if hospital else 'Not assigned',
                'created_at': donation.created_at.isoformat(),
                'updated_at': donation.updated_at.isoformat()
            })
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@donor_bp.route('/donations/<int:donation_id>', methods=['GET'])
@jwt_required()
def get_donation_details(donation_id):
    """Get specific donation details"""
    try:
        donor_id = get_jwt_identity()
        donation = OrganDonation.query.filter_by(id=donation_id, donor_id=donor_id).first()
        
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        return jsonify({
            'id': donation.id,
            'organ_type': donation.organ_type,
            'status': donation.status,
            'medical_notes': donation.medical_notes,
            'blockchain_hash': donation.blockchain_hash,
            'created_at': donation.created_at.isoformat(),
            'updated_at': donation.updated_at.isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@donor_bp.route('/blockchain/<int:donation_id>', methods=['GET'])
@jwt_required()
def get_blockchain_proof(donation_id):
    """Get blockchain proof for a donation"""
    try:
        donor_id = get_jwt_identity()
        donation = OrganDonation.query.filter_by(id=donation_id, donor_id=donor_id).first()
        
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        if not donation.blockchain_hash:
            return jsonify({'error': 'Donation not yet recorded on blockchain'}), 404
        
        return jsonify({
            'donation_id': donation.id,
            'organ_type': donation.organ_type,
            'status': donation.status,
            'blockchain_hash': donation.blockchain_hash,
            'created_at': donation.created_at.isoformat(),
            'message': 'This donation is permanently recorded on the blockchain'
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@donor_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_donor_stats():
    """Get donor statistics"""
    try:
        donor_id = get_jwt_identity()
        
        total_donations = OrganDonation.query.filter_by(donor_id=donor_id).count()
        pending_donations = OrganDonation.query.filter_by(donor_id=donor_id, status='pending').count()
        approved_donations = OrganDonation.query.filter_by(donor_id=donor_id, status='approved').count()
        matched_donations = OrganDonation.query.filter_by(donor_id=donor_id, status='matched').count()
        
        return jsonify({
            'total_donations': total_donations,
            'pending': pending_donations,
            'approved': approved_donations,
            'matched': matched_donations
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
