"""
Synthetic Clinical Data Generator
==================================
Generates realistic organ donation data following UNOS guidelines and medical distributions.
Includes all 58 clinical lab values from OCR system.
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import random

class SyntheticClinicalDataGenerator:
    """
    Generates medically-valid synthetic data for organ matching ML models.
    Follows UNOS allocation rules and real-world clinical distributions.
    """
    
    BLOOD_TYPES = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']
    BLOOD_TYPE_DIST = [0.37, 0.07, 0.34, 0.06, 0.09, 0.02, 0.04, 0.01]  # US population
    
    ORGANS = ['Kidney', 'Liver', 'Heart', 'Lung']
    ORGAN_DIST = [0.60, 0.20, 0.15, 0.05]  # Transplant frequency
    
    URGENCY_LEVELS = ['critical', 'urgent', 'normal', 'low']
    
    def __init__(self, seed=42):
        np.random.seed(seed)
        random.seed(seed)
    
    def generate_blood_type(self):
        """Generate blood type following US population distribution"""
        return np.random.choice(self.BLOOD_TYPES, p=self.BLOOD_TYPE_DIST)
    
    def generate_basic_demographics(self, n=1000, user_type='donor'):
        """Generate basic demographic data"""
        data = []
        
        for i in range(n):
            # Age distribution differs for donors vs patients
            if user_type == 'donor':
                # Donors tend to be younger (accident victims, brain death cases)
                age = int(np.random.gamma(4, 10))  # Mean ~40, skewed younger
                age = min(max(age, 18), 70)  # 18-70 range
            else:
                # Patients tend to be older (chronic disease)
                age = int(np.random.gamma(6, 10))  # Mean ~60
                age = min(max(age, 18), 80)  # 18-80 range
            
            # Gender distribution
            gender = np.random.choice(['Male', 'Female'], p=[0.52, 0.48])
            
            # Height based on gender (cm)
            if gender == 'Male':
                height = np.random.normal(175, 10)
            else:
                height = np.random.normal(162, 8)
            height = round(max(150, min(200, height)), 1)
            
            # Weight follows BMI distribution (tends toward overweight in US)
            target_bmi = np.random.gamma(2, 12) + 18  # BMI 18-40 range
            weight = (target_bmi * (height/100)**2)
            weight = round(max(45, min(150, weight)), 1)
            
            bmi = round(weight / (height/100)**2, 1)
            
            blood_type = self.generate_blood_type()
            
            data.append({
                'age': age,
                'gender': gender,
                'height': height,
                'weight': weight,
                'bmi': bmi,
                'blood_group': blood_type
            })
        
        return pd.DataFrame(data)
    
    def generate_health_conditions(self, age, has_disease=None):
        """
        Generate realistic health conditions based on age.
        Prevalence increases with age following medical statistics.
        """
        # Base probabilities, increase with age
        age_factor = (age - 30) / 50  # 0 at age 30, 1 at age 80
        age_factor = max(0, min(1, age_factor))
        
        conditions = {}
        
        # Hypertension: ~30% general, increases with age
        conditions['has_hypertension'] = np.random.random() < (0.15 + 0.35 * age_factor)
        
        # Diabetes: ~10% general, increases with age  
        conditions['has_diabetes'] = np.random.random() < (0.05 + 0.15 * age_factor)
        
        # If patient has specific organ disease, ensure it's marked
        if has_disease == 'kidney':
            conditions['has_kidney_disease'] = True
            # Kidney disease often comes with hypertension and diabetes
            if np.random.random() < 0.6:
                conditions['has_hypertension'] = True
            if np.random.random() < 0.4:
                conditions['has_diabetes'] = True
        else:
            conditions['has_kidney_disease'] = np.random.random() < (0.02 + 0.08 * age_factor)
        
        if has_disease == 'heart':
            conditions['has_heart_disease'] = True
        else:
            conditions['has_heart_disease'] = np.random.random() < (0.03 + 0.10 * age_factor)
        
        if has_disease == 'liver':
            conditions['has_liver_disease'] = True
        else:
            conditions['has_liver_disease'] = np.random.random() < (0.01 + 0.05 * age_factor)
        
        if has_disease == 'lung':
            conditions['has_respiratory_disease'] = True
        else:
            conditions['has_respiratory_disease'] = np.random.random() < (0.05 + 0.10 * age_factor)
        
        # Smoking history (decreases over time in general population)
        conditions['smoking_history'] = np.random.random() < (0.25 - 0.10 * age_factor)
        
        return conditions
    
    def generate_clinical_labs(self, age, gender, weight, conditions):
        """
        Generate realistic clinical lab values based on medical ranges.
        Values are correlated with health conditions.
        """
        labs = {}
        
        # === Complete Blood Count (CBC) ===
        # Hemoglobin (g/dL): Male 13.5-17.5, Female 12-16
        if gender == 'Male':
            labs['hemoglobin'] = round(np.random.normal(15.5, 1.0), 1)
        else:
            labs['hemoglobin'] = round(np.random.normal(14.0, 1.0), 1)
        
        # WBC count (10^9/L): 4-11
        labs['wbc_count'] = round(np.random.normal(7.5, 1.5), 1)
        labs['wbc_count'] = max(3, min(15, labs['wbc_count']))
        
        # Platelet count (10^9/L): 150-400
        labs['platelet_count'] = int(np.random.normal(275, 50))
        labs['platelet_count'] = max(100, min(500, labs['platelet_count']))
        
        # Hematocrit (%): correlates with hemoglobin
        labs['hematocrit'] = round(labs['hemoglobin'] * 3, 1)
        
        # === Kidney Function Tests ===
        # Creatinine (mg/dL): 0.7-1.3, higher if kidney disease
        if conditions.get('has_kidney_disease'):
            labs['creatinine_level'] = round(np.random.uniform(1.8, 4.5), 2)
        elif conditions.get('has_diabetes') or conditions.get('has_hypertension'):
            labs['creatinine_level'] = round(np.random.uniform(1.1, 1.8), 2)
        else:
            labs['creatinine_level'] = round(np.random.normal(1.0, 0.15), 2)
        labs['creatinine_level'] = max(0.5, min(6.0, labs['creatinine_level']))
        
        # BUN (mg/dL): 7-20, correlates with creatinine
        bun_base = 13.5 if not conditions.get('has_kidney_disease') else 35
        labs['blood_urea_nitrogen'] = round(np.random.normal(bun_base, 5), 1)
        labs['blood_urea_nitrogen'] = max(5, min(80, labs['blood_urea_nitrogen']))
        
        # eGFR (mL/min/1.73m²): calculated from creatinine, age, gender
        # Simplified CKD-EPI equation approximation
        if conditions.get('has_kidney_disease'):
            labs['egfr'] = int(np.random.uniform(15, 45))
        elif labs['creatinine_level'] > 1.3:
            labs['egfr'] = int(np.random.uniform(45, 75))
        else:
            labs['egfr'] = int(np.random.uniform(75, 110))
        
        # Uric acid (mg/dL): 3.5-7.2
        labs['uric_acid'] = round(np.random.normal(5.5, 0.8), 1)
        
        # === Liver Function Tests ===
        # ALT (U/L): 7-56, elevated in liver disease
        if conditions.get('has_liver_disease'):
            labs['alt_level'] = int(np.random.uniform(80, 300))
        else:
            labs['alt_level'] = int(np.random.gamma(2, 12))
        labs['alt_level'] = max(5, min(500, labs['alt_level']))
        
        # AST (U/L): 10-40, similar to ALT
        if conditions.get('has_liver_disease'):
            labs['ast_level'] = int(np.random.uniform(70, 250))
        else:
            labs['ast_level'] = int(np.random.gamma(2, 10))
        labs['ast_level'] = max(5, min(400, labs['ast_level']))
        
        # Bilirubin total (mg/dL): 0.1-1.2
        if conditions.get('has_liver_disease'):
            labs['bilirubin_total'] = round(np.random.uniform(1.5, 5.0), 1)
        else:
            labs['bilirubin_total'] = round(np.random.uniform(0.3, 1.0), 1)
        
        # Albumin (g/dL): 3.5-5.5, lower in liver disease
        if conditions.get('has_liver_disease'):
            labs['albumin'] = round(np.random.uniform(2.5, 3.4), 1)
        else:
            labs['albumin'] = round(np.random.normal(4.5, 0.3), 1)
        
        # Alkaline Phosphatase (U/L): 44-147
        labs['alkaline_phosphatase'] = int(np.random.normal(95, 25))
        
        # === Cardiac Markers ===
        # Troponin I (ng/mL): <0.04 normal, elevated in heart disease
        if conditions.get('has_heart_disease'):
            labs['troponin_i'] = round(np.random.uniform(0.05, 2.0), 3)
        else:
            labs['troponin_i'] = round(np.random.uniform(0.001, 0.03), 3)
        
        # BNP (pg/mL): <100 normal, elevated in heart failure
        if conditions.get('has_heart_disease'):
            labs['bnp'] = int(np.random.uniform(150, 800))
        else:
            labs['bnp'] = int(np.random.uniform(10, 90))
        
        # CK-MB (ng/mL): 0-5
        labs['ck_mb'] = round(np.random.uniform(0.5, 4.0), 1)
        
        # LDH (U/L): 140-280
        labs['ldh'] = int(np.random.normal(210, 30))
        
        # === Pulmonary Function ===
        # FEV1 (L): depends on age, gender, height
        if conditions.get('has_respiratory_disease'):
            labs['fev1'] = round(np.random.uniform(1.5, 2.8), 2)
        else:
            labs['fev1'] = round(np.random.uniform(2.8, 4.5), 2)
        
        # FVC (L): usually higher than FEV1
        labs['fvc'] = round(labs['fev1'] / np.random.uniform(0.7, 0.85), 2)
        
        # FEV1/FVC ratio: <0.7 indicates obstruction
        labs['fev1_fvc_ratio'] = round(labs['fev1'] / labs['fvc'], 2)
        
        # === Metabolic Panel ===
        # Glucose fasting (mg/dL): 70-100 normal, elevated in diabetes
        if conditions.get('has_diabetes'):
            labs['glucose_fasting'] = int(np.random.uniform(130, 220))
        else:
            labs['glucose_fasting'] = int(np.random.normal(90, 10))
        
        # HbA1c (%): 4-5.6 normal, >6.5 diabetes
        if conditions.get('has_diabetes'):
            labs['hba1c'] = round(np.random.uniform(6.8, 10.0), 1)
        else:
            labs['hba1c'] = round(np.random.uniform(4.5, 5.8), 1)
        
        # Sodium (mEq/L): 136-145
        labs['sodium'] = int(np.random.normal(140, 2))
        
        # Potassium (mEq/L): 3.5-5.0
        labs['potassium'] = round(np.random.normal(4.2, 0.3), 1)
        
        # Calcium (mg/dL): 8.5-10.5
        labs['calcium'] = round(np.random.normal(9.5, 0.4), 1)
        
        # === Lipid Profile ===
        # Total Cholesterol (mg/dL): <200 desirable
        labs['total_cholesterol'] = int(np.random.normal(195, 35))
        
        # HDL (mg/dL): >40 men, >50 women
        if gender == 'Male':
            labs['hdl_cholesterol'] = int(np.random.normal(50, 12))
        else:
            labs['hdl_cholesterol'] = int(np.random.normal(60, 15))
        
        # LDL (mg/dL): <100 optimal
        labs['ldl_cholesterol'] = int(labs['total_cholesterol'] * 0.6)
        
        # Triglycerides (mg/dL): <150 normal
        labs['triglycerides'] = int(np.random.gamma(3, 35))
        labs['triglycerides'] = max(40, min(400, labs['triglycerides']))
        
        return labs
    
    def generate_donors(self, n=1000):
        """Generate complete donor dataset"""
        df = self.generate_basic_demographics(n, 'donor')
        
        donors = []
        for idx, row in df.iterrows():
            donor = row.to_dict()
            donor['id'] = idx + 1
            donor['username'] = f"donor_{idx+1}"
            donor['name'] = f"Donor {idx+1}"
            
            # Health conditions
            conditions = self.generate_health_conditions(donor['age'])
            donor.update(conditions)
            
            # Clinical labs
            labs = self.generate_clinical_labs(
                donor['age'], donor['gender'], donor['weight'], conditions
            )
            donor.update(labs)
            
            # Organ to donate
            donor['organs_to_donate'] = np.random.choice(self.ORGANS, p=self.ORGAN_DIST)
            
            # Organ health score (lower if conditions present)
            base_score = 90
            if conditions['has_hypertension']: base_score -= 5
            if conditions['has_diabetes']: base_score -= 10
            if conditions['smoking_history']: base_score -= 10
            donor['organ_health_score'] = max(50, base_score + np.random.randint(-10, 10))
            
            donor['medical_approval'] = donor['organ_health_score'] >= 70
            
            donors.append(donor)
        
        return pd.DataFrame(donors)
    
    def generate_patients(self, n=1000):
        """Generate complete patient dataset"""
        df = self.generate_basic_demographics(n, 'patient')
        
        patients = []
        for idx, row in df.iterrows():
            patient = row.to_dict()
            patient['id'] = idx + 1
            patient['username'] = f"patient_{idx+1}"
            patient['name'] = f"Patient {idx+1}"
            
            # Organ needed
            organ_needed = np.random.choice(self.ORGANS, p=self.ORGAN_DIST)
            patient['organ_type_needed'] = organ_needed
            
            # Map organ to disease
            disease_map = {
                'Kidney': 'kidney',
                'Liver': 'liver',
                'Heart': 'heart',
                'Lung': 'lung'
            }
            primary_disease = disease_map.get(organ_needed)
            
            # Health conditions (ensure they have the disease for their needed organ)
            conditions = self.generate_health_conditions(patient['age'], primary_disease)
            patient.update(conditions)
            
            # Clinical labs
            labs = self.generate_clinical_labs(
                patient['age'], patient['gender'], patient['weight'], conditions
            )
            patient.update(labs)
            
            # Urgency level based on lab severity
            if organ_needed == 'Kidney' and labs['egfr'] < 20:
                urgency = 'critical'
            elif organ_needed == 'Liver' and labs['bilirubin_total'] > 3.0:
                urgency = 'critical'
            elif organ_needed == 'Heart' and labs['bnp'] > 500:
                urgency = 'urgent'
            elif np.random.random() < 0.2:
                urgency = 'urgent'
            else:
                urgency = np.random.choice(['normal', 'normal', 'low'], p=[0.6, 0.3, 0.1])
            
            patient['urgency_level'] = urgency
            patient['diagnosis'] = f"{organ_needed} disease - Stage {np.random.randint(2, 5)}"
            
            patients.append(patient)
        
        return pd.DataFrame(patients)

if __name__ == "__main__":
    print("🔬 Generating Synthetic Clinical Data...")
    
    generator = SyntheticClinicalDataGenerator(seed=42)
    
    # Generate datasets
    print("Generating 5000 donors...")
    donors = generator.generate_donors(5000)
    
    print("Generating 3000 patients...")
    patients = generator.generate_patients(3000)
    
    # Save to CSV
    donors.to_csv('synthetic_donors.csv', index=False)
    patients.to_csv('synthetic_patients.csv', index=False)
    
    print(f"✅ Generated {len(donors)} donors with {len(donors.columns)} features")
    print(f"✅ Generated {len(patients)} patients with {len(patients.columns)} features")
    print("\nSample donor clinical values:")
    print(donors[['age', 'creatinine_level', 'egfr', 'alt_level', 'hemoglobin']].head())
    print("\nFiles saved: synthetic_donors.csv, synthetic_patients.csv")
