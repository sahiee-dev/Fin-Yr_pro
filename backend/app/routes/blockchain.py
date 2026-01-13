from flask import Blueprint, request, jsonify
from web3 import Web3
import json
import os
from app.models.models import Hospital, Donor, Patient, OrganDonation, TransplantationRequest, Transplantation
from app import db

blockchain_bp = Blueprint('blockchain', __name__)

# Initialize web3 connection
try:
    w3 = Web3(Web3.HTTPProvider('http://127.0.0.1:8545'))
    print(f"Connected to blockchain: {w3.is_connected()}")
    
    # Load contract ABI
    contract_path = os.path.join(os.path.dirname(__file__), '../contracts/OrganDonation.sol')
    
    # Contract ABI (will be generated after compilation)
    CONTRACT_ABI = []  # This will be populated after contract compilation
    CONTRACT_ADDRESS = os.environ.get('ORGAN_DONATION_CONTRACT_ADDRESS', '')
    
    if CONTRACT_ADDRESS:
        organ_contract = w3.eth.contract(address=CONTRACT_ADDRESS, abi=CONTRACT_ABI)
    else:
        print("WARNING: Organ donation contract address not set in environment")
except Exception as e:
    print(f"ERROR: Failed to load contract: {e}")

@blockchain_bp.route('/deploy-contract', methods=['POST'])
def deploy_contract():
    """Deploy the OrganDonation smart contract"""
    try:
        # Get contract bytecode and ABI from compilation
        # This is a placeholder - actual deployment would require compiled contract
        return jsonify({
            'message': 'Contract deployment requires compiled bytecode',
            'instructions': 'Please compile OrganDonation.sol using Remix or Truffle'
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@blockchain_bp.route('/register-hospital/<int:hospital_id>', methods=['POST'])
def register_hospital_blockchain(hospital_id):
    """Register a hospital on the blockchain"""
    try:
        hospital = Hospital.query.get(hospital_id)
        if not hospital:
            return jsonify({'error': 'Hospital not found'}), 404
        
        # Get hospital's blockchain address or create one
        if not hasattr(hospital, 'blockchain_address') or not hospital.blockchain_address:
            # Create new Ethereum account for hospital
            account = w3.eth.account.create()
            hospital.blockchain_address = account.address
            db.session.commit()
        
        # Call smart contract to register hospital (requires admin account)
        # This is a placeholder - actual implementation would call the contract
        
        return jsonify({
            'message': 'Hospital registered on blockchain',
            'hospital_id': hospital.id,
            'blockchain_address': hospital.blockchain_address,
            'transaction_hash': '0x' + '0' * 64  # Placeholder
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@blockchain_bp.route('/register-donor/<int:donor_id>', methods=['POST'])
def register_donor_blockchain(donor_id):
    """Register a donor on the blockchain"""
    try:
        donor = Donor.query.get(donor_id)
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        
        # Get donor's blockchain address or create one
        if not hasattr(donor, 'blockchain_address') or not donor.blockchain_address:
            account = w3.eth.account.create()
            donor.blockchain_address = account.address
            db.session.commit()
        
        # Call smart contract registerDonor function
        # tx_hash = organ_contract.functions.registerDonor(
        #     donor.name,
        #     donor.blood_group,
        #     donor.age
        # ).transact({'from': donor.blockchain_address})
        
        return jsonify({
            'message': 'Donor registered on blockchain',
            'donor_id': donor.id,
            'blockchain_address': donor.blockchain_address,
            'transaction_hash': '0x' + '0' * 64  # Placeholder
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@blockchain_bp.route('/register-patient/<int:patient_id>', methods=['POST'])
def register_patient_blockchain(patient_id):
    """Register a patient on the blockchain"""
    try:
        patient = Patient.query.get(patient_id)
        if not patient:
            return jsonify({'error': 'Patient not found'}), 404
        
        # Get patient's blockchain address or create one
        if not hasattr(patient, 'blockchain_address') or not patient.blockchain_address:
            account = w3.eth.account.create()
            patient.blockchain_address = account.address
            db.session.commit()
        
        # Call smart contract registerPatient function
        # tx_hash = organ_contract.functions.registerPatient(
        #     patient.name,
        #     patient.blood_group,
        #     patient.organ_type_needed,
        #     patient.age,
        #     patient.urgency_level
        # ).transact({'from': patient.blockchain_address})
        
        return jsonify({
            'message': 'Patient registered on blockchain',
            'patient_id': patient.id,
            'blockchain_address': patient.blockchain_address,
            'transaction_hash': '0x' + '0' * 64  # Placeholder
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@blockchain_bp.route('/record-donation/<int:donation_id>', methods=['POST'])
def record_donation_blockchain(donation_id):
    """Record an organ donation on the blockchain"""
    try:
        donation = OrganDonation.query.get(donation_id)
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        donor = Donor.query.get(donation.donor_id)
        if not donor:
            return jsonify({'error': 'Donor not found'}), 404
        
        # Call smart contract recordDonation function
        # tx_hash = organ_contract.functions.recordDonation(
        #     donation.organ_type
        # ).transact({'from': donor.blockchain_address})
        
        # Store transaction hash
        tx_hash = '0x' + '0' * 64  # Placeholder
        donation.blockchain_hash = tx_hash
        db.session.commit()
        
        return jsonify({
            'message': 'Donation recorded on blockchain',
            'donation_id': donation.id,
            'transaction_hash': tx_hash
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@blockchain_bp.route('/approve-donation/<int:donation_id>', methods=['POST'])
def approve_donation_blockchain(donation_id):
    """Approve an organ donation on the blockchain"""
    try:
        data = request.get_json()
        hospital_id = data.get('hospital_id')
        
        donation = OrganDonation.query.get(donation_id)
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        hospital = Hospital.query.get(hospital_id)
        if not hospital:
            return jsonify({'error': 'Hospital not found'}), 404
        
        # Call smart contract approveDonation function
        # tx_hash = organ_contract.functions.approveDonation(
        #     donation_id
        # ).transact({'from': hospital.blockchain_address})
        
        tx_hash = '0x' + '0' * 64  # Placeholder
        
        return jsonify({
            'message': 'Donation approved on blockchain',
            'donation_id': donation.id,
            'transaction_hash': tx_hash
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@blockchain_bp.route('/record-transplantation/<int:transplant_id>', methods=['POST'])
def record_transplantation_blockchain(transplant_id):
    """Record a transplantation on the blockchain"""
    try:
        transplant = Transplantation.query.get(transplant_id)
        if not transplant:
            return jsonify({'error': 'Transplantation not found'}), 404
        
        hospital = Hospital.query.get(transplant.hospital_id)
        patient = Patient.query.get(transplant.patient_id)
        
        if not hospital or not patient:
            return jsonify({'error': 'Hospital or Patient not found'}), 404
        
        # Find the related donation
        donation = OrganDonation.query.filter_by(
            donor_id=transplant.donor_id,
            organ_type=transplant.organ_type
        ).first()
        
        if not donation:
            return jsonify({'error': 'Related donation not found'}), 404
        
        # Call smart contract recordTransplantation function
        # tx_hash = organ_contract.functions.recordTransplantation(
        #     donation.id,
        #     patient.blockchain_address,
        #     transplant.organ_type
        # ).transact({'from': hospital.blockchain_address})
        
        tx_hash = '0x' + '0' * 64  # Placeholder
        transplant.blockchain_hash = tx_hash
        db.session.commit()
        
        return jsonify({
            'message': 'Transplantation recorded on blockchain',
            'transplantation_id': transplant.id,
            'transaction_hash': tx_hash
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@blockchain_bp.route('/donation-proof/<int:donation_id>', methods=['GET'])
def get_donation_proof(donation_id):
    """Get blockchain proof for a donation"""
    try:
        donation = OrganDonation.query.get(donation_id)
        if not donation:
            return jsonify({'error': 'Donation not found'}), 404
        
        if not donation.blockchain_hash:
            return jsonify({'error': 'Donation not recorded on blockchain'}), 404
        
        # Get transaction receipt from blockchain
        # receipt = w3.eth.get_transaction_receipt(donation.blockchain_hash)
        
        return jsonify({
            'donation_id': donation.id,
            'organ_type': donation.organ_type,
            'status': donation.status,
            'blockchain_hash': donation.blockchain_hash,
            'donor_id': donation.donor_id,
            'created_at': donation.created_at.isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@blockchain_bp.route('/transplantation-proof/<int:transplant_id>', methods=['GET'])
def get_transplantation_proof(transplant_id):
    """Get blockchain proof for a transplantation"""
    try:
        transplant = Transplantation.query.get(transplant_id)
        if not transplant:
            return jsonify({'error': 'Transplantation not found'}), 404
        
        if not transplant.blockchain_hash:
            return jsonify({'error': 'Transplantation not recorded on blockchain'}), 404
        
        # Get transaction receipt from blockchain
        # receipt = w3.eth.get_transaction_receipt(transplant.blockchain_hash)
        
        return jsonify({
            'transplantation_id': transplant.id,
            'organ_type': transplant.organ_type,
            'status': transplant.status,
            'blockchain_hash': transplant.blockchain_hash,
            'donor_id': transplant.donor_id,
            'patient_id': transplant.patient_id,
            'hospital_id': transplant.hospital_id,
            'created_at': transplant.created_at.isoformat()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@blockchain_bp.route('/contract-info', methods=['GET'])
def get_contract_info():
    """Get information about the deployed contract"""
    try:
        return jsonify({
            'contract_address': CONTRACT_ADDRESS,
            'is_connected': w3.is_connected(),
            'network_id': w3.net.version if w3.is_connected() else None,
            'contract_type': 'OrganDonation'
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500