// Blood group compatibility checker
export const isBloodCompatible = (donorBloodGroup, patientBloodGroup) => {
    const compatibility = {
        'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
        'O+': ['O+', 'A+', 'B+', 'AB+'],
        'A-': ['A-', 'A+', 'AB-', 'AB+'],
        'A+': ['A+', 'AB+'],
        'B-': ['B-', 'B+', 'AB-', 'AB+'],
        'B+': ['B+', 'AB+'],
        'AB-': ['AB-', 'AB+'],
        'AB+': ['AB+']
    };

    return compatibility[donorBloodGroup]?.includes(patientBloodGroup) || false;
};

export const getCompatibilityScore = (donor, patient) => {
    let score = 0;

    // Blood group compatibility (most important)
    if (isBloodCompatible(donor.blood_group, patient.blood_group)) {
        score += 40;
    } else {
        return 0; // Incompatible - return 0
    }

    // Age compatibility (prefer similar ages)
    const ageDiff = Math.abs(donor.age - patient.age);
    if (ageDiff <= 5) score += 20;
    else if (ageDiff <= 10) score += 15;
    else if (ageDiff <= 15) score += 10;
    else if (ageDiff <= 20) score += 5;

    // Urgency bonus
    if (patient.urgency_level === 'critical') score += 20;
    else if (patient.urgency_level === 'urgent') score += 15;
    else score += 10;

    // Gender match bonus (some organs prefer same gender)
    if (donor.gender === patient.gender) score += 10;

    return score;
};

export const getBloodGroupColor = (bloodGroup) => {
    const colors = {
        'O-': '#e74c3c',
        'O+': '#c0392b',
        'A-': '#3498db',
        'A+': '#2980b9',
        'B-': '#2ecc71',
        'B+': '#27ae60',
        'AB-': '#9b59b6',
        'AB+': '#8e44ad'
    };
    return colors[bloodGroup] || '#95a5a6';
};
