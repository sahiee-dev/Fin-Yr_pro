"""
Blood Compatibility Utility
Checks blood group compatibility for organ donation
"""

def is_blood_compatible(donor_blood_group, patient_blood_group):
    """Check if donor blood group is compatible with patient"""
    compatibility = {
        'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
        'O+': ['O+', 'A+', 'B+', 'AB+'],
        'A-': ['A-', 'A+', 'AB-', 'AB+'],
        'A+': ['A+', 'AB+'],
        'B-': ['B-', 'B+', 'AB-', 'AB+'],
        'B+': ['B+', 'AB+'],
        'AB-': ['AB-', 'AB+'],
        'AB+': ['AB+']
    }
    
    return patient_blood_group in compatibility.get(donor_blood_group, [])

def get_compatibility_score(donor, patient):
    """Calculate compatibility score between donor and patient"""
    score = 0
    
    # Blood group compatibility (most important)
    if is_blood_compatible(donor.blood_group, patient.blood_group):
        score += 40
    else:
        return 0  # Incompatible
    
    # Age compatibility
    age_diff = abs(donor.age - patient.age)
    if age_diff <= 5:
        score += 20
    elif age_diff <= 10:
        score += 15
    elif age_diff <= 15:
        score += 10
    elif age_diff <= 20:
        score += 5
    
    # Urgency bonus
    if hasattr(patient, 'urgency_level'):
        if patient.urgency_level == 'critical':
            score += 20
        elif patient.urgency_level == 'urgent':
            score += 15
        else:
            score += 10
    
    # Gender match bonus
    if donor.gender == patient.gender:
        score += 10
    
    return score
