from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from app.models.models import Hospital, Donor, Patient
from app import db, JWT_SECRET_KEY

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/hospitals', methods=['GET'])
def get_all_hospitals():
    """Get all hospitals for selection dropdown (dynamically from database)"""
    hospitals = Hospital.query.all()
    return jsonify([{
        'id': h.id,
        'name': h.name,
        'address': h.address,
        'specialization': h.specialization
    } for h in hospitals]), 200

@auth_bp.route('/hospital/login', methods=['POST'])
def hospital_login():
    data = request.get_json()
    hospital = Hospital.query.filter_by(name=data.get('name')).first()
    
    if hospital and hospital.check_password(data.get('password')):
        access_token = create_access_token(identity=hospital.id)
        return jsonify({
            'access_token': access_token,
            'hospital_id': hospital.id,
            'name': hospital.name
        }), 200
    return jsonify({'message': 'Invalid credentials'}), 401

@auth_bp.route('/hospital/signup', methods=['POST'])
def hospital_signup():
    data = request.get_json()
    print("Received hospital signup data:", data)
    
    if Hospital.query.filter_by(name=data.get('name')).first():
        return jsonify({'message': 'Hospital name already exists'}), 400
    if Hospital.query.filter_by(email=data.get('email')).first():
        return jsonify({'message': 'Email already exists'}), 400
    if Hospital.query.filter_by(license_number=data.get('licenseNumber')).first():
        return jsonify({'message': 'License number already exists'}), 400
    
    hospital = Hospital(
        name=data.get('name'),
        email=data.get('email'),
        license_number=data.get('licenseNumber'),
        address=data.get('address'),
        phone_number=data.get('phoneNumber'),
        specialization=data.get('specialization', [])
    )
    hospital.set_password(data.get('password'))
    
    db.session.add(hospital)
    db.session.commit()
    
    return jsonify({'message': 'Hospital registered successfully'}), 201

@auth_bp.route('/donor/signup', methods=['POST'])
def donor_signup():
    data = request.get_json()
    print("Received donor signup data:", data)
    
    if Donor.query.filter_by(username=data.get('username')).first():
        return jsonify({'message': 'Username already exists'}), 400
    
    # Calculate BMI if height and weight provided
    height = data.get('height')
    weight = data.get('weight')
    bmi = None
    if height and weight and height > 0:
        bmi = round(weight / ((height / 100) ** 2), 1)
    
    donor = Donor(
        username=data.get('username'),
        name=data.get('name'),
        address=data.get('address'),
        gender=data.get('gender'),
        mobile_number=data.get('mobile_number'),
        blood_group=data.get('blood_group'),
        age=data.get('age'),
        medical_history=data.get('medical_history', ''),
        # NEW ML fields
        height=height,
        weight=weight,
        bmi=bmi,
        smoking_history=data.get('smoking_history', False),
        has_hypertension=data.get('has_hypertension', False),
        has_diabetes=data.get('has_diabetes', False),
        has_kidney_disease=data.get('has_kidney_disease', False),
        has_heart_disease=data.get('has_heart_disease', False),
        organ_health_score=data.get('organ_health_score', 80.0),
        organs_to_donate=data.get('organs_to_donate', []),
        medical_approval=data.get('medical_approval', False)
    )
    donor.set_password(data.get('password'))
    
    db.session.add(donor)
    db.session.commit()
    
    return jsonify({'message': 'Donor registered successfully'}), 201

@auth_bp.route('/donor/login', methods=['POST'])
def donor_login():
    data = request.get_json()
    donor = Donor.query.filter_by(username=data.get('username')).first()
    
    if donor and donor.check_password(data.get('password')):
        access_token = create_access_token(identity=donor.id)
        return jsonify({
            'access_token': access_token,
            'donor_id': donor.id,
            'username': donor.username
        }), 200
    return jsonify({'message': 'Invalid credentials'}), 401

@auth_bp.route('/patient/signup', methods=['POST'])
def patient_signup():
    data = request.get_json()
    print("Received patient signup data:", data)
    
    if Patient.query.filter_by(username=data.get('username')).first():
        return jsonify({'message': 'Username already exists'}), 400
    
    # Calculate BMI if height and weight provided
    height = data.get('height')
    weight = data.get('weight')
    bmi = None
    if height and weight and height > 0:
        bmi = round(weight / ((height / 100) ** 2), 1)
    
    # Calculate risk index based on conditions
    risk_index = 0.0
    if data.get('has_hypertension'):
        risk_index += 0.15
    if data.get('has_diabetes'):
        risk_index += 0.20
    if data.get('has_kidney_disease'):
        risk_index += 0.25
    if data.get('has_heart_disease'):
        risk_index += 0.25
    # Urgency adds to risk
    urgency = data.get('urgency_level', 'normal')
    if urgency == 'critical':
        risk_index += 0.30
    elif urgency == 'urgent':
        risk_index += 0.15
    risk_index = min(round(risk_index, 2), 1.0)  # Cap at 1.0
    
    patient = Patient(
        username=data.get('username'),
        name=data.get('name'),
        blood_group=data.get('blood_group'),
        organ_type_needed=data.get('organ_type_needed'),
        age=data.get('age'),
        gender=data.get('gender'),
        address=data.get('address'),
        mobile_number=data.get('mobile_number'),
        medical_history=data.get('medical_history', ''),
        urgency_level=urgency,
        # NEW ML fields
        height=height,
        weight=weight,
        bmi=bmi,
        diagnosis=data.get('diagnosis', ''),
        has_hypertension=data.get('has_hypertension', False),
        has_diabetes=data.get('has_diabetes', False),
        has_kidney_disease=data.get('has_kidney_disease', False),
        has_heart_disease=data.get('has_heart_disease', False),
        creatinine_level=data.get('creatinine_level'),
        alt_level=data.get('alt_level'),
        ast_level=data.get('ast_level'),
        ejection_fraction=data.get('ejection_fraction'),
        risk_index=risk_index
    )
    patient.set_password(data.get('password'))
    
    db.session.add(patient)
    db.session.commit()
    
    return jsonify({'message': 'Patient registered successfully'}), 201

@auth_bp.route('/patient/login', methods=['POST'])
def patient_login():
    data = request.get_json()
    patient = Patient.query.filter_by(username=data.get('username')).first()
    
    if patient and patient.check_password(data.get('password')):
        access_token = create_access_token(identity=patient.id)
        return jsonify({
            'access_token': access_token,
            'patient_id': patient.id,
            'username': patient.username
        }), 200
    return jsonify({'message': 'Invalid credentials'}), 401 