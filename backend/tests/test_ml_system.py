"""
ML System Test Suite
====================
Comprehensive tests for the Organ Match ML System.
"""

import sys
import os

# Add backend to path for imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from app.ml.predictor import predictor, get_match_explanation
import json

def print_header(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}")

def print_result(test_name, passed, details=""):
    status = "✅ PASS" if passed else "❌ FAIL"
    print(f"\n{status}: {test_name}")
    if details:
        print(f"       {details}")

def test_model_loading():
    """Test that all models are loaded correctly."""
    print_header("TEST: Model Loading")
    
    expected_models = ['kidney', 'heart', 'liver', 'lung']
    loaded_models = list(predictor.models.keys())
    
    all_loaded = all(m in loaded_models for m in expected_models)
    print_result(
        "All organ models loaded",
        all_loaded,
        f"Loaded: {loaded_models}"
    )
    return all_loaded

def test_blood_compatibility():
    """Test blood type compatibility logic."""
    print_header("TEST: Blood Type Compatibility")
    
    test_cases = [
        ('O', 'A', True, "O is universal donor"),
        ('O', 'O', True, "O to O"),
        ('A', 'A', True, "A to A"),
        ('A', 'O', False, "A cannot donate to O"),
        ('B', 'A', False, "B cannot donate to A"),
        ('AB', 'AB', True, "AB to AB"),
        ('AB', 'O', False, "AB can only donate to AB"),
    ]
    
    all_passed = True
    for donor, patient, expected, description in test_cases:
        result = predictor.is_blood_compatible(donor, patient)
        passed = result == expected
        if not passed:
            all_passed = False
        print_result(
            f"Blood: {donor} → {patient}",
            passed,
            f"{description}: Expected {expected}, Got {result}"
        )
    
    return all_passed

def test_prediction_scores():
    """Test that prediction scores are in valid range and make sense."""
    print_header("TEST: Prediction Scores")
    
    test_cases = [
        # (description, donor_data, patient_data, expected_range)
        (
            "Perfect Heart Match (Young, Same Blood, Close Weight)",
            {'age': 25, 'weight': 70, 'blood_group': 'O', 'organ_type': 'Heart'},
            {'age': 28, 'weight': 72, 'blood_group': 'A'},
            (40, 100)  # Should be high
        ),
        (
            "Poor Heart Match (Old Donor)",
            {'age': 65, 'weight': 70, 'blood_group': 'O', 'organ_type': 'Heart'},
            {'age': 28, 'weight': 72, 'blood_group': 'A'},
            (0, 50)  # Should be low due to age
        ),
        (
            "Incompatible Blood Types",
            {'age': 25, 'weight': 70, 'blood_group': 'A', 'organ_type': 'Heart'},
            {'age': 28, 'weight': 72, 'blood_group': 'O'},
            (0, 35)  # Should be very low - A cannot donate to O
        ),
        (
            "Kidney Standard Match",
            {'age': 35, 'weight': 75, 'blood_group': 'O', 'organ_type': 'Kidney'},
            {'age': 40, 'weight': 70, 'blood_group': 'O'},
            (0, 100)  # Kidney uses real data, predictions vary
        ),
        (
            "Liver Compatible Match",
            {'age': 45, 'weight': 80, 'blood_group': 'A', 'organ_type': 'Liver'},
            {'age': 50, 'weight': 75, 'blood_group': 'A'},
            (30, 100)
        ),
    ]
    
    all_passed = True
    for description, donor, patient, (min_score, max_score) in test_cases:
        score = predictor.predict_match_score(donor, patient)
        passed = min_score <= score <= max_score
        if not passed:
            all_passed = False
        print_result(
            description,
            passed,
            f"Score: {score:.1f}% (Expected: {min_score}-{max_score}%)"
        )
    
    return all_passed

def test_match_explanation():
    """Test that match explanations are generated correctly."""
    print_header("TEST: Match Explanation Generation")
    
    donor = {'age': 30, 'weight': 70, 'blood_group': 'O', 'organ_type': 'Heart'}
    patient = {'age': 35, 'weight': 72, 'blood_group': 'A'}
    
    explanation = get_match_explanation(donor, patient)
    
    # Check all expected fields exist
    required_fields = ['score', 'score_category', 'blood_compatible', 'factors', 'recommendation']
    all_fields_present = all(field in explanation for field in required_fields)
    
    print_result(
        "Explanation has all required fields",
        all_fields_present,
        f"Fields: {list(explanation.keys())}"
    )
    
    # Check factors
    has_factors = len(explanation.get('factors', [])) > 0
    print_result(
        "Explanation includes factors",
        has_factors,
        f"Number of factors: {len(explanation.get('factors', []))}"
    )
    
    # Print sample explanation
    print(f"\n  Sample Explanation:")
    print(f"    Score: {explanation['score']}%")
    print(f"    Category: {explanation['score_category']}")
    print(f"    Blood Compatible: {explanation['blood_compatible']}")
    print(f"    Recommendation: {explanation['recommendation']}")
    
    return all_fields_present and has_factors

def test_edge_cases():
    """Test edge cases and error handling."""
    print_header("TEST: Edge Cases")
    
    all_passed = True
    
    # Test unknown organ type
    score = predictor.predict_match_score(
        {'age': 30, 'weight': 70, 'blood_group': 'O', 'organ_type': 'Unknown'},
        {'age': 35, 'weight': 72, 'blood_group': 'O'}
    )
    passed = score >= 0  # Should return a fallback score, not crash
    if not passed:
        all_passed = False
    print_result("Unknown organ type handling", passed, f"Score: {score}")
    
    # Test missing weight (should use default)
    score = predictor.predict_match_score(
        {'age': 30, 'blood_group': 'O', 'organ_type': 'Heart'},
        {'age': 35, 'blood_group': 'O'}
    )
    passed = score >= 0
    if not passed:
        all_passed = False
    print_result("Missing weight handling", passed, f"Score: {score}")
    
    # Test extreme ages
    score = predictor.predict_match_score(
        {'age': 18, 'weight': 70, 'blood_group': 'O', 'organ_type': 'Heart'},
        {'age': 75, 'weight': 72, 'blood_group': 'O'}
    )
    passed = 0 <= score <= 100
    if not passed:
        all_passed = False
    print_result("Extreme age difference", passed, f"Score: {score}")
    
    return all_passed

def run_all_tests():
    """Run all tests and summarize results."""
    print("\n" + "="*60)
    print("  ORGAN MATCH ML SYSTEM - TEST SUITE")
    print("="*60)
    
    results = {
        'Model Loading': test_model_loading(),
        'Blood Compatibility': test_blood_compatibility(),
        'Prediction Scores': test_prediction_scores(),
        'Match Explanation': test_match_explanation(),
        'Edge Cases': test_edge_cases(),
    }
    
    print_header("TEST SUMMARY")
    
    total = len(results)
    passed = sum(results.values())
    
    for test_name, result in results.items():
        status = "✅" if result else "❌"
        print(f"  {status} {test_name}")
    
    print(f"\n  Total: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n  🎉 ALL TESTS PASSED!")
        return 0
    else:
        print(f"\n  ⚠️  {total - passed} tests failed")
        return 1

if __name__ == "__main__":
    exit_code = run_all_tests()
    exit(exit_code)
