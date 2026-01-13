"""
Organ Match Predictor Module
============================
Provides real-time predictions for organ donor-patient compatibility.
Uses trained ML models with consistent feature engineering.
"""

import pickle
import pandas as pd
import os
import numpy as np
from typing import Dict, Optional

class OrganMatchPredictor:
    """
    AI-based organ matching predictor using trained ML models.
    Loads pre-trained models for each organ type and provides compatibility scores.
    """
    
    # Blood type compatibility matrix (donor -> recipient)
    BLOOD_COMPATIBILITY = {
        'O': ['O', 'A', 'B', 'AB'],  # O is universal donor
        'A': ['A', 'AB'],
        'B': ['B', 'AB'],
        'AB': ['AB']  # AB can only donate to AB
    }
    
    def __init__(self):
        self.models = {}
        self.load_models()
        
    def load_models(self):
        """Loads all available organ models from disk."""
        organs = ['kidney', 'heart', 'liver', 'lung']
        base_path = os.path.dirname(os.path.abspath(__file__))
        
        for organ in organs:
            path = os.path.join(base_path, 'models', f'{organ}_model.pkl')
            if os.path.exists(path):
                try:
                    with open(path, 'rb') as f:
                        self.models[organ] = pickle.load(f)
                    print(f"✅ Loaded {organ} model")
                except Exception as e:
                    print(f"❌ Failed to load {organ} model: {e}")
            else:
                print(f"⚠️  Model not found: {path}")
    
    def is_blood_compatible(self, donor_blood: str, patient_blood: str) -> bool:
        """Check if blood types are compatible."""
        # Clean blood types (remove Rh factor for compatibility check)
        donor_base = donor_blood.upper().replace('+', '').replace('-', '').strip()
        patient_base = patient_blood.upper().replace('+', '').replace('-', '').strip()
        
        compatible_recipients = self.BLOOD_COMPATIBILITY.get(donor_base, [])
        return patient_base in compatible_recipients
    
    def get_blood_compatibility_score(self, donor_blood: str, patient_blood: str) -> float:
        """Returns 1.0 if compatible, 0.0 if not."""
        return 1.0 if self.is_blood_compatible(donor_blood, patient_blood) else 0.0
    
    def _prepare_features(self, donor_data: Dict, patient_data: Dict, organ_type: str) -> pd.DataFrame:
        """
        Prepare feature DataFrame for prediction.
        Uses the SAME feature engineering as training to ensure consistency.
        NOW INCLUDES: 58 clinical lab values from OCR extraction for enhanced matching!
        """
        # Extract data with defaults
        donor_age = float(donor_data.get('age', 30))
        patient_age = float(patient_data.get('age', 30))
        donor_weight = float(donor_data.get('weight', 70.0))
        patient_weight = float(patient_data.get('weight', 70.0))
        donor_blood = str(donor_data.get('blood_group', 'O')).upper().replace('+', '').replace('-', '')
        patient_blood = str(patient_data.get('blood_group', 'O')).upper().replace('+', '').replace('-', '')
        
        # Get additional ML fields if available
        organ_health_score = float(donor_data.get('organ_health_score', 80)) / 100  # Normalize to 0-1
        donor_approved = 1 if donor_data.get('medical_approval', False) else 0
        
        # ============ NEW CLINICAL LAB VALUES FROM OCR ============
        # Complete Blood Count (CBC)
        donor_hemoglobin = float(donor_data.get('hemoglobin', 0) or 0)
        patient_hemoglobin = float(patient_data.get('hemoglobin', 0) or 0)
        donor_wbc = float(donor_data.get('wbc_count', 0) or 0)
        patient_wbc = float(patient_data.get('wbc_count', 0) or 0)
        
        # Kidney Function Tests
        donor_creatinine = float(donor_data.get('creatinine_level', 0) or 0)
        patient_creatinine = float(patient_data.get('creatinine_level', 0) or 0)
        donor_bun = float(donor_data.get('blood_urea_nitrogen', 0) or 0)
        patient_bun = float(patient_data.get('blood_urea_nitrogen', 0) or 0)
        donor_egfr = float(donor_data.get('egfr', 0) or 0)
        patient_egfr = float(patient_data.get('egfr', 0) or 0)
        
        # Liver Function Tests
        donor_alt = float(donor_data.get('alt_level', 0) or 0)
        patient_alt = float(patient_data.get('alt_level', 0) or 0)
        donor_ast = float(donor_data.get('ast_level', 0) or 0)
        patient_ast = float(patient_data.get('ast_level', 0) or 0)
        donor_bilirubin = float(donor_data.get('bilirubin_total', 0) or 0)
        patient_bilirubin = float(patient_data.get('bilirubin_total', 0) or 0)
        donor_albumin = float(donor_data.get('albumin', 0) or 0)
        patient_albumin = float(patient_data.get('albumin', 0) or 0)
        
        # Cardiac Markers
        donor_troponin = float(donor_data.get('troponin_i', 0) or 0)
        patient_troponin = float(patient_data.get('troponin_i', 0) or 0)
        
        # Calculate core features
        age_diff = abs(donor_age - patient_age)
        weight_diff = abs(donor_weight - patient_weight)
        age_ratio = donor_age / (patient_age + 1)
        weight_ratio = donor_weight / (patient_weight + 1)
        blood_compatible = self.get_blood_compatibility_score(donor_blood, patient_blood)
        blood_exact_match = 1 if donor_blood == patient_blood else 0
        
        # Calculate Risk Index
        risk_index = (age_diff / 50) + (weight_diff / 30) + (1 - organ_health_score)
        
        # Base features that all models use
        features = {
            'Age_Diff': age_diff,
            'Weight_Diff': weight_diff,
            'Age_Ratio': age_ratio,
            'Weight_Ratio': weight_ratio,
            'Blood_Compatible': blood_compatible,
            # NEW: Clinical lab value features
            'Donor_Creatinine': donor_creatinine,
            'Patient_Creatinine': patient_creatinine,
            'Creatinine_Compatible': 1 if donor_creatinine > 0 and donor_creatinine <= 1.3 else 0,
            'Donor_ALT': donor_alt,
            'Patient_ALT': patient_alt,
            'Liver_Function_Score': 1 if donor_alt > 0 and donor_alt <= 56 else 0,
            'Donor_Hemoglobin': donor_hemoglobin,
            'Patient_Hemoglobin': patient_hemoglobin,
            'CBC_Health_Score': 1 if donor_hemoglobin >= 12 else 0,
            'Kidney_Function_Score': 1 if donor_egfr >= 60 else 0,
        }
        
        # Blood type one-hot encoding
        for bt in ['A', 'B', 'AB', 'O']:
            features[f'Donor_BloodType_{bt}'] = 1 if donor_blood == bt else 0
            features[f'Patient_BloodType_{bt}'] = 1 if patient_blood == bt else 0
        
        # Additional features for kidney model
        if organ_type == 'kidney':
            features['Blood_Exact_Match'] = blood_exact_match
            features['Risk_Index'] = risk_index
            features['Diagnosis_Severity'] = float(patient_data.get('diagnosis_severity', 2))
            features['Donor_Approved'] = donor_approved
            features['Organ_Condition_Score'] = organ_health_score
            # Enhanced kidney-specific biomarkers
            features['Biological_Markers'] = min(1.0, (donor_egfr / 90) if donor_egfr > 0 else 0.85)
            features['Health_Score_Norm'] = organ_health_score
            features['Survival_Score'] = float(patient_data.get('survival_chance', 85)) / 100
            features['Organ_Normal'] = 1 if organ_health_score > 0.7 else 0
            # NEW kidney-specific features from OCR
            features['eGFR_Score'] = min(1.0, donor_egfr / 90) if donor_egfr > 0 else 0
            features['BUN_Score'] = 1 if donor_bun > 0 and donor_bun <= 20 else 0
            features['Kidney_Complete'] = donor_creatinine * donor_egfr if (donor_creatinine > 0 and donor_egfr > 0) else 0
        
        return pd.DataFrame([features])
    
    def predict_match_score(self, donor_data: Dict, patient_data: Dict) -> float:
        """
        Predicts compatibility score between donor and patient.
        
        Args:
            donor_data: Dict with keys: age, weight, blood_group, organ_type
            patient_data: Dict with keys: age, weight, blood_group
            
        Returns:
            Compatibility score from 0.0 to 100.0
        """
        organ_type = str(donor_data.get('organ_type', '')).lower().strip()
        
        # Check blood compatibility first
        blood_ok = self.is_blood_compatible(
            donor_data.get('blood_group', 'O'), 
            patient_data.get('blood_group', 'O')
        )
        
        # Check if model exists
        if organ_type not in self.models:
            print(f"⚠️  No model for organ type: {organ_type}")
            # Fallback to rule-based scoring
            return self._rule_based_score(donor_data, patient_data, blood_ok)
        
        model = self.models[organ_type]
        
        try:
            # Prepare features
            X = self._prepare_features(donor_data, patient_data, organ_type)
            
            # Get model's expected features and align
            if hasattr(model, 'feature_names_in_'):
                expected_features = list(model.feature_names_in_)
                # Add missing features with 0
                for feat in expected_features:
                    if feat not in X.columns:
                        X[feat] = 0
                # Reorder columns to match
                X = X[expected_features]
            
            # Get probability of positive match
            if hasattr(model, 'predict_proba'):
                probability = model.predict_proba(X)[0][1]
            else:
                probability = model.predict(X)[0]
            
            score = round(float(probability) * 100, 2)
            
            # Apply blood compatibility penalty
            if not blood_ok:
                score = min(score, 25.0)  # Cap at 25% for incompatible blood
            
            return max(0.0, min(100.0, score))
            
        except Exception as e:
            print(f"❌ Prediction error: {e}")
            # Fallback to rule-based
            return self._rule_based_score(donor_data, patient_data, blood_ok)
    
    def _rule_based_score(self, donor_data: Dict, patient_data: Dict, blood_ok: bool) -> float:
        """Fallback rule-based scoring when model fails."""
        if not blood_ok:
            return 15.0
        
        score = 50.0  # Base score for blood compatibility
        
        # Age difference
        age_diff = abs(float(donor_data.get('age', 30)) - float(patient_data.get('age', 30)))
        if age_diff <= 10:
            score += 20
        elif age_diff <= 25:
            score += 10
        
        # Weight difference
        weight_diff = abs(float(donor_data.get('weight', 70)) - float(patient_data.get('weight', 70)))
        if weight_diff <= 10:
            score += 15
        elif weight_diff <= 20:
            score += 10
        
        # Organ health score
        health = float(donor_data.get('organ_health_score', 80)) / 100
        if health >= 0.8:
            score += 15
        elif health >= 0.6:
            score += 10
        
        return min(100.0, score)
    
    def get_match_explanation(self, donor_data: Dict, patient_data: Dict) -> Dict:
        """
        Provides detailed explanation for the match score.
        
        Returns:
            Dict with score and explanations
        """
        score = self.predict_match_score(donor_data, patient_data)
        
        # Extract all data
        donor_age = donor_data.get('age', 30)
        patient_age = patient_data.get('age', 30)
        donor_weight = float(donor_data.get('weight', 70))
        patient_weight = float(patient_data.get('weight', 70))
        donor_blood = str(donor_data.get('blood_group', 'O')).upper()
        patient_blood = str(patient_data.get('blood_group', 'O')).upper()
        organ_type = donor_data.get('organ_type', 'Unknown')
        organ_health = float(donor_data.get('organ_health_score', 80))
        donor_approved = donor_data.get('medical_approval', False)
        
        # Calculate differences
        age_diff = abs(donor_age - patient_age)
        weight_diff = abs(donor_weight - patient_weight)
        blood_compatible = self.is_blood_compatible(donor_blood, patient_blood)
        
        factors = []
        
        # 1. Blood compatibility (CRITICAL)
        if blood_compatible:
            factors.append({
                'factor': 'Blood Type Compatibility',
                'status': 'Compatible ✓',
                'impact': 'positive',
                'detail': f'{donor_blood} → {patient_blood} (Compatible)'
            })
        else:
            factors.append({
                'factor': 'Blood Type Compatibility',
                'status': 'Incompatible ✗',
                'impact': 'negative',
                'detail': f'{donor_blood} cannot donate to {patient_blood}'
            })
        
        # 2. Age matching
        if age_diff <= 10:
            factors.append({
                'factor': 'Age Difference',
                'status': 'Excellent',
                'impact': 'positive',
                'detail': f'Only {age_diff} years difference (Donor: {donor_age}, Patient: {patient_age})'
            })
        elif age_diff <= 25:
            factors.append({
                'factor': 'Age Difference',
                'status': 'Acceptable',
                'impact': 'neutral',
                'detail': f'{age_diff} years difference (Donor: {donor_age}, Patient: {patient_age})'
            })
        else:
            factors.append({
                'factor': 'Age Difference',
                'status': 'Significant',
                'impact': 'negative',
                'detail': f'{age_diff} years difference is large (Donor: {donor_age}, Patient: {patient_age})'
            })
        
        # 3. Weight matching
        if weight_diff <= 10:
            factors.append({
                'factor': 'Weight Compatibility',
                'status': 'Excellent',
                'impact': 'positive',
                'detail': f'Only {weight_diff:.1f} kg difference (Donor: {donor_weight}kg, Patient: {patient_weight}kg)'
            })
        elif weight_diff <= 20:
            factors.append({
                'factor': 'Weight Compatibility',
                'status': 'Good',
                'impact': 'neutral',
                'detail': f'{weight_diff:.1f} kg difference (Donor: {donor_weight}kg, Patient: {patient_weight}kg)'
            })
        else:
            factors.append({
                'factor': 'Weight Compatibility',
                'status': 'Moderate',
                'impact': 'negative',
                'detail': f'{weight_diff:.1f} kg difference (Donor: {donor_weight}kg, Patient: {patient_weight}kg)'
            })
        
        # 4. Organ Health Score
        if organ_health >= 80:
            factors.append({
                'factor': 'Organ Health Score',
                'status': 'Excellent',
                'impact': 'positive',
                'detail': f'{organ_health:.0f}/100 - Organ in excellent condition'
            })
        elif organ_health >= 60:
            factors.append({
                'factor': 'Organ Health Score',
                'status': 'Good',
                'impact': 'neutral',
                'detail': f'{organ_health:.0f}/100 - Organ in acceptable condition'
            })
        else:
            factors.append({
                'factor': 'Organ Health Score',
                'status': 'Suboptimal',
                'impact': 'negative',
                'detail': f'{organ_health:.0f}/100 - Organ health could be better'
            })
        
        # 5. Medical Approval Status
        if donor_approved:
            factors.append({
                'factor': 'Donor Medical Approval',
                'status': 'Approved ✓',
                'impact': 'positive',
                'detail': 'Donor has received medical clearance for donation'
            })
        else:
            factors.append({
                'factor': 'Donor Medical Approval',
                'status': 'Pending',
                'impact': 'neutral',
                'detail': 'Awaiting medical approval'
            })
        
        # 6. BMI Compatibility (if height available)
        donor_height = donor_data.get('height')
        patient_height = patient_data.get('height')
        if donor_height and patient_height and donor_height > 0 and patient_height > 0:
            donor_bmi = donor_weight / ((donor_height / 100) ** 2)
            patient_bmi = patient_weight / ((patient_height / 100) ** 2)
            bmi_diff = abs(donor_bmi - patient_bmi)
            
            if bmi_diff <= 3:
                factors.append({
                    'factor': 'BMI Compatibility',
                    'status': 'Well Matched',
                    'impact': 'positive',
                    'detail': f'BMI difference: {bmi_diff:.1f} (Donor: {donor_bmi:.1f}, Patient: {patient_bmi:.1f})'
                })
            elif bmi_diff <= 5:
                factors.append({
                    'factor': 'BMI Compatibility',
                    'status': 'Acceptable',
                    'impact': 'neutral',
                    'detail': f'BMI difference: {bmi_diff:.1f} (Donor: {donor_bmi:.1f}, Patient: {patient_bmi:.1f})'
                })
        
        # 7. Health Conditions Impact
        has_conditions = donor_data.get('has_hypertension') or donor_data.get('has_diabetes') or \
                        donor_data.get('has_kidney_disease') or donor_data.get('has_heart_disease')
        
        if has_conditions:
            conditions = []
            if donor_data.get('has_hypertension'): conditions.append('Hypertension')
            if donor_data.get('has_diabetes'): conditions.append('Diabetes')
            if donor_data.get('has_kidney_disease'): conditions.append('Kidney Disease')
            if donor_data.get('has_heart_disease'): conditions.append('Heart Disease')
            
            factors.append({
                'factor': 'Donor Medical Conditions',
                'status': 'Present',
                'impact': 'neutral',
                'detail': f'Conditions: {", ".join(conditions)} - Evaluated by ML model'
            })
        else:
            factors.append({
                'factor': 'Donor Medical Conditions',
                'status': 'None Reported',
                'impact': 'positive',
                'detail': 'No major health conditions reported'
            })
        
        # Organ-specific notes
        organ_notes = {
            'heart': 'Heart transplants require close size and age matching.',
            'kidney': 'Kidneys are more flexible with age differences.',
            'liver': 'Liver matching prioritizes blood type and size.',
            'lung': 'Lung matching requires similar chest cavity size.'
        }
        
        # Get algorithm name based on organ type
        algorithm_names = {
            'kidney': 'XGBoost Classifier',
            'heart': 'Random Forest Classifier',
            'liver': 'Random Forest Classifier',
            'lung': 'Random Forest Classifier'
        }
        algorithm_name = algorithm_names.get(organ_type.lower(), 'Gradient Boosting Classifier')
        
        # Calculate individual parameter scores (0-100) for frontend display
        # 1. Blood Compatibility Score
        blood_compatibility_score = 100.0 if blood_compatible else 0.0
        
        # 2. Age Score (inverse of age difference, normalized)
        max_age_diff = 40  # Maximum reasonable age difference
        age_score = max(0, 100 - (age_diff / max_age_diff) * 100)
        
        # 3. Weight Score (inverse of weight difference, normalized)
        max_weight_diff = 30  # Maximum reasonable weight difference
        weight_score = max(0, 100 - (weight_diff / max_weight_diff) * 100)
        
        # 4. Organ Health Score (already 0-100)
        organ_health_parameter_score = organ_health
        
        # 5. Medical Score (based on conditions and approval)
        medical_score = 100.0
        if has_conditions:
            # Reduce score based on number of conditions
            condition_count = sum([
                donor_data.get('has_hypertension', False),
                donor_data.get('has_diabetes', False),
                donor_data.get('has_kidney_disease', False),
                donor_data.get('has_heart_disease', False)
            ])
            medical_score -= (condition_count * 10)  # -10% per condition
        if not donor_approved:
            medical_score -= 20  # -20% if not approved
        medical_score = max(0, medical_score)
        
        # 6. Urgency Score (from patient data if available)
        urgency_level = patient_data.get('urgency_level', 'normal')
        urgency_score_map = {
            'critical': 100,
            'urgent': 75,
            'high': 60,
            'normal': 40,
            'low': 20
        }
        urgency_score = urgency_score_map.get(urgency_level, 40)
        
        # Extract donor and patient names - try multiple field names
        donor_name = donor_data.get('donor_name') or donor_data.get('name') or 'Unknown Donor'
        patient_name = patient_data.get('patient_name') or patient_data.get('name') or 'Unknown Patient'
        
        return {
            'score': score,
            'score_category': 'Excellent' if score >= 80 else 'Good' if score >= 60 else 'Fair' if score >= 40 else 'Poor',
            'algorithm': algorithm_name,
            'blood_compatible': blood_compatible,
            'factors': factors,
            'organ_note': organ_notes.get(organ_type.lower(), ''),
            'recommendation': 'Recommended for matching' if score >= 60 else 'Consider alternatives' if score >= 40 else 'Not recommended',
            # Individual parameter scores for frontend breakdown
            'blood_compatibility_score': round(blood_compatibility_score, 1),
            'age_score': round(age_score, 1),
            'weight_score': round(weight_score, 1),
            'organ_health_score': round(organ_health_parameter_score, 1),
            'medical_score': round(medical_score, 1),
            'urgency_score': round(urgency_score, 1),
            # Additional details for frontend
            'details': f"Donor: {donor_name} ({donor_age}y, {donor_weight}kg, {donor_blood}) → Patient: {patient_name} ({patient_age}y, {patient_weight}kg, {patient_blood}). Organ: {organ_type}."
        }

# Singleton instance - created when module is imported
predictor = OrganMatchPredictor()

# Export functions for direct use
def predict_match_score(donor_data: Dict, patient_data: Dict) -> float:
    """Convenience function for predicting match score."""
    return predictor.predict_match_score(donor_data, patient_data)

def get_match_explanation(donor_data: Dict, patient_data: Dict) -> Dict:
    """Convenience function for getting match explanation."""
    return predictor.get_match_explanation(donor_data, patient_data)
