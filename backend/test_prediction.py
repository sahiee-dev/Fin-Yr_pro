from app.ml.predictor import predictor

def test_prediction():
    print("Testing AI Predictor...")
    
    # Test Case 1: Perfect Heart Match (Young, Same Blood)
    donor1 = {'age': 25, 'weight': 70, 'blood_group': 'A', 'organ_type': 'Heart'}
    patient1 = {'age': 28, 'weight': 72, 'blood_group': 'A'}
    score1 = predictor.predict_match_score(donor1, patient1)
    print(f"Test 1 (Perfect Heart): Score = {score1} (Expected > 80)")
    
    # Test Case 2: Bad Heart Match (Old Donor)
    donor2 = {'age': 70, 'weight': 70, 'blood_group': 'A', 'organ_type': 'Heart'}
    patient2 = {'age': 28, 'weight': 72, 'blood_group': 'A'}
    score2 = predictor.predict_match_score(donor2, patient2)
    print(f"Test 2 (Old Heart Donor): Score = {score2} (Expected < 50)")
    
    # Test Case 3: Kidney Match (Real Data Logic)
    donor3 = {'age': 30, 'weight': 70, 'blood_group': 'O', 'organ_type': 'Kidney'}
    patient3 = {'age': 35, 'weight': 75, 'blood_group': 'O'}
    score3 = predictor.predict_match_score(donor3, patient3)
    print(f"Test 3 (Kidney): Score = {score3}")

if __name__ == "__main__":
    test_prediction()
