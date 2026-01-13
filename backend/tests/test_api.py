"""
Test Suite for Organ Donation System
Tests all API endpoints, services, and blockchain integration
"""

import pytest
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app
from app.models.models import db, Hospital, Donor, Patient
import json

@pytest.fixture
def app():
    """Create application for testing"""
    app = create_app()
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()

@pytest.fixture
def client(app):
    """Create test client"""
    return app.test_client()

@pytest.fixture
def auth_headers(client):
    """Get authentication headers"""
    # Register and login hospital
    client.post('/api/auth/hospital/register', json={
        'name': 'Test Hospital',
        'email': 'test@hospital.com',
        'password': 'password123',
        'address': '123 Test St',
        'contact_number': '1234567890',
        'license_number': 'LIC123',
        'specializations': 'Cardiology'
    })
    
    response = client.post('/api/auth/hospital/login', json={
        'email': 'test@hospital.com',
        'password': 'password123'
    })
    
    token = json.loads(response.data)['token']
    return {'Authorization': f'Bearer {token}'}

# Authentication Tests
class TestAuthentication:
    def test_hospital_registration(self, client):
        """Test hospital registration"""
        response = client.post('/api/auth/hospital/register', json={
            'name': 'New Hospital',
            'email': 'new@hospital.com',
            'password': 'password123',
            'address': '456 Test Ave',
            'contact_number': '9876543210',
            'license_number': 'LIC456',
            'specializations': 'Neurology'
        })
        assert response.status_code == 201
        data = json.loads(response.data)
        assert 'token' in data
    
    def test_hospital_login(self, client):
        """Test hospital login"""
        # Register first
        client.post('/api/auth/hospital/register', json={
            'name': 'Login Test Hospital',
            'email': 'login@hospital.com',
            'password': 'password123',
            'address': '789 Test Blvd',
            'contact_number': '5555555555',
            'license_number': 'LIC789',
            'specializations': 'Orthopedics'
        })
        
        # Login
        response = client.post('/api/auth/hospital/login', json={
            'email': 'login@hospital.com',
            'password': 'password123'
        })
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'token' in data
    
    def test_donor_registration(self, client):
        """Test donor registration"""
        response = client.post('/api/auth/donor/register', json={
            'name': 'John Donor',
            'email': 'john@donor.com',
            'password': 'password123',
            'blood_group': 'O+',
            'age': 30,
            'gender': 'Male',
            'mobile_number': '1112223333',
            'address': '111 Donor St',
            'medical_history': 'Healthy'
        })
        assert response.status_code == 201
    
    def test_patient_registration(self, client):
        """Test patient registration"""
        response = client.post('/api/auth/patient/register', json={
            'name': 'Jane Patient',
            'email': 'jane@patient.com',
            'password': 'password123',
            'blood_group': 'A+',
            'age': 35,
            'gender': 'Female',
            'mobile_number': '4445556666',
            'address': '222 Patient Ave',
            'organ_type_needed': 'Kidney',
            'urgency_level': 'urgent',
            'medical_history': 'Kidney disease'
        })
        assert response.status_code == 201

# Hospital API Tests
class TestHospitalAPI:
    def test_get_analytics(self, client, auth_headers):
        """Test hospital analytics endpoint"""
        response = client.get('/api/hospital/analytics', headers=auth_headers)
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'donations' in data
        assert 'transplantations' in data
    
    def test_get_pending_donors(self, client, auth_headers):
        """Test get pending donors"""
        response = client.get('/api/hospital/donors/pending', headers=auth_headers)
        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list)

# Encryption Tests
class TestEncryption:
    def test_aes_encryption(self):
        """Test AES-256 encryption"""
        from app.services.encryption_service import encryption_service
        
        original = "Sensitive medical data"
        encrypted = encryption_service.encrypt_data(original)
        decrypted = encryption_service.decrypt_data(encrypted)
        
        assert encrypted != original
        assert decrypted == original
    
    def test_rsa_key_generation(self):
        """Test RSA key pair generation"""
        from app.services.encryption_service import encryption_service
        
        keys = encryption_service.generate_rsa_key_pair()
        assert 'private_key' in keys
        assert 'public_key' in keys
        assert 'BEGIN PRIVATE KEY' in keys['private_key']
        assert 'BEGIN PUBLIC KEY' in keys['public_key']
    
    def test_digital_signature(self):
        """Test digital signature creation and verification"""
        from app.services.encryption_service import encryption_service
        
        keys = encryption_service.generate_rsa_key_pair()
        data = "Important document"
        
        signature = encryption_service.sign_data(data, keys['private_key'])
        is_valid = encryption_service.verify_signature(data, signature, keys['public_key'])
        
        assert is_valid == True

# IPFS Simulation Tests
class TestIPFS:
    def test_ipfs_upload(self):
        """Test IPFS upload simulation"""
        from app.services.ipfs_service import ipfs_service
        
        content = "Medical record content"
        result = ipfs_service.upload_to_ipfs(content, "medical_record.txt")
        
        assert result['success'] == True
        assert 'ipfs_hash' in result
        assert result['ipfs_hash'].startswith('Qm')
    
    def test_ipfs_retrieval(self):
        """Test IPFS retrieval simulation"""
        from app.services.ipfs_service import ipfs_service
        
        content = "Test document"
        upload_result = ipfs_service.upload_to_ipfs(content, "test.txt")
        ipfs_hash = upload_result['ipfs_hash']
        
        retrieve_result = ipfs_service.retrieve_from_ipfs(ipfs_hash)
        assert retrieve_result['success'] == True
        assert retrieve_result['content'].decode() == content

# Blood Compatibility Tests
class TestBloodCompatibility:
    def test_compatible_blood_groups(self):
        """Test blood group compatibility"""
        from app.utils.blood_compatibility import is_blood_compatible
        
        # O- is universal donor
        assert is_blood_compatible('O-', 'A+') == True
        assert is_blood_compatible('O-', 'AB+') == True
        
        # AB+ is universal recipient
        assert is_blood_compatible('A+', 'AB+') == True
        assert is_blood_compatible('O+', 'AB+') == True
        
        # Incompatible
        assert is_blood_compatible('A+', 'B+') == False
        assert is_blood_compatible('AB+', 'O-') == False

if __name__ == '__main__':
    pytest.main([__file__, '-v'])
