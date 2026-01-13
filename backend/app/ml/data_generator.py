"""
Enhanced Synthetic Data Generator
=================================
Generates medically realistic synthetic datasets for Heart, Liver, and Lung transplants
based on UNOS (United Network for Organ Sharing) allocation rules.
"""

import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta
import os

# Configuration
DATA_DIR = 'backend/data'
NUM_SAMPLES_PER_ORGAN = 1000
RANDOM_SEED = 42

# UNOS-Based Medical Rules for Each Organ
ORGAN_RULES = {
    'Heart': {
        'donor_age_max': 55,          # Ideal donor age limit
        'donor_age_penalty_start': 45, # Age where penalty begins
        'weight_diff_max': 20,         # Max weight difference in kg
        'weight_diff_ideal': 10,       # Ideal weight difference
        'age_diff_max': 20,            # Max age difference
        'description': 'Heart transplants require strict size and age matching.'
    },
    'Liver': {
        'donor_age_max': 70,           # Liver more flexible with age
        'donor_age_penalty_start': 55,
        'weight_diff_max': 30,         # Size matching less critical
        'weight_diff_ideal': 15,
        'age_diff_max': 30,
        'description': 'Liver allocation prioritizes blood type and MELD score.'
    },
    'Lung': {
        'donor_age_max': 65,
        'donor_age_penalty_start': 50,
        'weight_diff_max': 15,         # Size matching very important
        'weight_diff_ideal': 8,
        'age_diff_max': 15,
        'description': 'Lung transplants require close size matching (chest cavity).'
    }
}

# Blood Type Compatibility (Donor → Recipient)
BLOOD_COMPATIBILITY = {
    'O': ['O', 'A', 'B', 'AB'],   # O is universal donor
    'A': ['A', 'AB'],
    'B': ['B', 'AB'],
    'AB': ['AB']                   # AB only to AB
}

def is_blood_compatible(donor_blood, patient_blood):
    """Check if donor blood type is compatible with patient."""
    return patient_blood in BLOOD_COMPATIBILITY.get(donor_blood, [])

def calculate_match_probability(organ, donor_age, patient_age, donor_weight, patient_weight, 
                                 donor_blood, patient_blood):
    """
    Calculate the probability of a successful match based on medical rules.
    Returns a value between 0 and 1.
    """
    rules = ORGAN_RULES[organ]
    
    # Blood compatibility is mandatory
    if not is_blood_compatible(donor_blood, patient_blood):
        return 0.0
    
    # Start with base probability
    probability = 1.0
    
    # Age factors
    age_diff = abs(donor_age - patient_age)
    if age_diff > rules['age_diff_max']:
        probability *= 0.3  # Significant penalty
    elif age_diff > rules['age_diff_max'] / 2:
        probability *= 0.7
    
    # Donor age penalty
    if donor_age > rules['donor_age_max']:
        probability *= 0.2
    elif donor_age > rules['donor_age_penalty_start']:
        penalty = (donor_age - rules['donor_age_penalty_start']) / (rules['donor_age_max'] - rules['donor_age_penalty_start'])
        probability *= (1 - penalty * 0.4)
    
    # Weight/Size matching
    weight_diff = abs(donor_weight - patient_weight)
    if weight_diff > rules['weight_diff_max']:
        probability *= 0.2
    elif weight_diff > rules['weight_diff_ideal']:
        penalty = (weight_diff - rules['weight_diff_ideal']) / (rules['weight_diff_max'] - rules['weight_diff_ideal'])
        probability *= (1 - penalty * 0.3)
    
    # Add some randomness (representing unknown factors)
    probability *= random.uniform(0.8, 1.0)
    
    return min(max(probability, 0), 1)  # Clamp between 0 and 1

def generate_organ_dataset(organ, num_samples=NUM_SAMPLES_PER_ORGAN):
    """Generate synthetic dataset for a specific organ type."""
    random.seed(RANDOM_SEED)
    np.random.seed(RANDOM_SEED)
    
    data = []
    rules = ORGAN_RULES[organ]
    
    for i in range(num_samples):
        # --- Generate Donor Attributes ---
        # Age: Normal distribution centered around 35-40
        donor_age = int(np.clip(np.random.normal(40, 15), 18, 75))
        # Weight: Normal distribution around 70-75 kg
        donor_weight = round(np.clip(np.random.normal(72, 15), 45, 120), 1)
        # Blood type: Approximate real-world distribution
        donor_blood = np.random.choice(
            ['O', 'A', 'B', 'AB'], 
            p=[0.44, 0.42, 0.10, 0.04]  # O: 44%, A: 42%, B: 10%, AB: 4%
        )
        
        # --- Generate Patient Attributes ---
        patient_age = int(np.clip(np.random.normal(45, 18), 5, 80))
        patient_weight = round(np.clip(np.random.normal(70, 18), 35, 130), 1)
        patient_blood = np.random.choice(
            ['O', 'A', 'B', 'AB'], 
            p=[0.44, 0.42, 0.10, 0.04]
        )
        
        # --- Calculate Match Probability ---
        match_prob = calculate_match_probability(
            organ, donor_age, patient_age, donor_weight, patient_weight,
            donor_blood, patient_blood
        )
        
        # Determine if this is a successful match (threshold based)
        match_status = 1 if match_prob > 0.5 else 0
        
        # Calculate derived features
        age_diff = abs(donor_age - patient_age)
        weight_diff = abs(donor_weight - patient_weight)
        
        data.append({
            'Donor_Age': donor_age,
            'Donor_Weight': donor_weight,
            'Donor_BloodType': donor_blood,
            'Patient_Age': patient_age,
            'Patient_Weight': patient_weight,
            'Patient_BloodType': patient_blood,
            'Organ_Type': organ,
            'Age_Diff': age_diff,
            'Weight_Diff': weight_diff,
            'Match_Probability': round(match_prob, 4),
            'Match_Status': match_status
        })
    
    return pd.DataFrame(data)

def generate_all_datasets():
    """Generate synthetic datasets for all organ types."""
    print("\n" + "="*60)
    print("SYNTHETIC DATA GENERATION")
    print("="*60)
    print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # Ensure data directory exists
    os.makedirs(DATA_DIR, exist_ok=True)
    
    for organ in ORGAN_RULES.keys():
        print(f"\n--- Generating {organ} Dataset ---")
        print(f"Rules: {ORGAN_RULES[organ]['description']}")
        
        df = generate_organ_dataset(organ)
        
        # Save to CSV
        output_path = os.path.join(DATA_DIR, f'{organ}_Transplant.csv')
        df.to_csv(output_path, index=False)
        
        # Statistics
        match_count = df['Match_Status'].sum()
        total = len(df)
        avg_prob = df['Match_Probability'].mean()
        
        print(f"  Generated: {total} samples")
        print(f"  Matches: {match_count} ({match_count/total:.1%})")
        print(f"  Avg Match Probability: {avg_prob:.2%}")
        print(f"  Saved to: {output_path}")
    
    print("\n" + "="*60)
    print("DATA GENERATION COMPLETE")
    print("="*60)

if __name__ == "__main__":
    generate_all_datasets()
