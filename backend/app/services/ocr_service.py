"""
OCR Service for Lab Report Analysis
Extracts clinical values from uploaded lab reports (PDF/images)
"""

import pytesseract
from PIL import Image
import cv2
import numpy as np
import re
from pdf2image import convert_from_path
import os
from datetime import datetime
import json

class OCRService:
    """Service for extracting clinical data from lab reports"""
    
    # Clinical test patterns for extraction
    CLINICAL_PATTERNS = {
        # Complete Blood Count (CBC)
        'hemoglobin': r'hemoglobin[:\s]+([0-9.]+)\s*(g/dL|gm/dL)',
        'wbc_count': r'(?:WBC|white blood cell)[:\s]+([0-9,]+)\s*(?:/µL|/uL|cells/µL)',
        'platelet_count': r'platelet[s]?[:\s]+([0-9,]+)\s*(?:/µL|/uL)',
        'hematocrit': r'hematocrit[:\s]+([0-9.]+)\s*%',
        
        # Kidney Function Tests (RFT)
        'creatinine_level': r'creatinine[:\s]+([0-9.]+)\s*(?:mg/dL|mg/dl)',
        'blood_urea_nitrogen': r'(?:BUN|blood urea nitrogen)[:\s]+([0-9.]+)\s*(?:mg/dL|mg/dl)',
        'egfr': r'(?:eGFR|GFR)[:\s]+([0-9.]+)\s*(?:mL/min|ml/min)',
        'uric_acid': r'uric acid[:\s]+([0-9.]+)\s*(?:mg/dL|mg/dl)',
        
        # Liver Function Tests (LFT)
        'alt_level': r'(?:ALT|SGPT)[:\s]+([0-9.]+)\s*(?:U/L|IU/L)',
        'ast_level': r'(?:AST|SGOT)[:\s]+([0-9.]+)\s*(?:U/L|IU/L)',
        'bilirubin_total': r'(?:total bilirubin|bilirubin total)[:\s]+([0-9.]+)\s*(?:mg/dL|mg/dl)',
        'albumin': r'albumin[:\s]+([0-9.]+)\s*(?:g/dL|gm/dL)',
        'alkaline_phosphatase': r'(?:alkaline phosphatase|ALP)[:\s]+([0-9.]+)\s*(?:U/L|IU/L)',
        
        # Cardiac Markers
        'troponin_i': r'troponin[:\s]+I[:\s]+([0-9.]+)\s*(?:ng/mL|ng/ml)',
        'bnp': r'(?:BNP|B-type natriuretic peptide)[:\s]+([0-9.]+)\s*(?:pg/mL|pg/ml)',
        'ck_mb': r'(?:CK-MB|CKMB)[:\s]+([0-9.]+)\s*(?:ng/mL|ng/ml)',
        'ldh': r'(?:LDH|lactate dehydrogenase)[:\s]+([0-9.]+)\s*(?:U/L|IU/L)',
        
        # Metabolic Panel
        'glucose_fasting': r'(?:glucose|fasting glucose)[:\s]+([0-9.]+)\s*(?:mg/dL|mg/dl)',
        'hba1c': r'(?:HbA1c|A1C)[:\s]+([0-9.]+)\s*%',
        'sodium': r'sodium[:\s]+([0-9.]+)\s*(?:mEq/L|mmol/L)',
        'potassium': r'potassium[:\s]+([0-9.]+)\s*(?:mEq/L|mmol/L)',
        'calcium': r'calcium[:\s]+([0-9.]+)\s*(?:mg/dL|mg/dl)',
        
        # Lipid Profile
        'total_cholesterol': r'(?:total cholesterol|cholesterol total)[:\s]+([0-9.]+)\s*(?:mg/dL|mg/dl)',
        'hdl_cholesterol': r'(?:HDL|HDL cholesterol)[:\s]+([0-9.]+)\s*(?:mg/dL|mg/dl)',
        'ldl_cholesterol': r'(?:LDL|LDL cholesterol)[:\s]+([0-9.]+)\s*(?:mg/dL|mg/dl)',
        'triglycerides': r'triglyceride[s]?[:\s]+([0-9.]+)\s*(?:mg/dL|mg/dl)',
        
        # Pulmonary Function
        'fev1': r'FEV1[:\s]+([0-9.]+)\s*L',
        'fvc': r'FVC[:\s]+([0-9.]+)\s*L',
        'fev1_fvc_ratio': r'FEV1/FVC[:\s]+([0-9.]+)\s*%',
    }
    
    # Normal ranges for validation
    NORMAL_RANGES = {
        'hemoglobin': (12.0, 16.0),
        'wbc_count': (4000, 11000),
        'platelet_count': (150000, 450000),
        'creatinine_level': (0.6, 1.2),
        'alt_level': (7, 56),
        'ast_level': (10, 40),
        'glucose_fasting': (70, 100),
        'total_cholesterol': (125, 200),
    }
    
    def __init__(self):
        """Initialize OCR service"""
        # Configure Tesseract path (update based on OS)
        # For macOS: /usr/local/bin/tesseract or /opt/homebrew/bin/tesseract
        # For Linux: /usr/bin/tesseract
        # For Windows: C:\\Program Files\\Tesseract-OCR\\tesseract.exe
        try:
            pytesseract.get_tesseract_version()
        except Exception as e:
            print(f"Warning: Tesseract not found. OCR may not work. Error: {e}")
    
    def preprocess_image(self, image_path):
        """
        Preprocess image for better OCR accuracy
        
        Args:
            image_path: Path to image file
            
        Returns:
            Preprocessed image as numpy array
        """
        # Read image
        img = cv2.imread(image_path)
        
        # Convert to grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Apply thresholding to improve contrast
        _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        # Denoise
        denoised = cv2.fastNlMeansDenoising(thresh, None, 10, 7, 21)
        
        return denoised
    
    def extract_text_from_image(self, image_path):
        """
        Extract text from image using Tesseract OCR
        
        Args:
            image_path: Path to image file
            
        Returns:
            Extracted text as string
        """
        try:
            # Preprocess image
            processed_img = self.preprocess_image(image_path)
            
            # Convert to PIL Image
            pil_img = Image.fromarray(processed_img)
            
            # Extract text using Tesseract
            text = pytesseract.image_to_string(pil_img, config='--psm 6')
            
            return text.strip()
        except Exception as e:
            print(f"Error extracting text from image: {e}")
            return ""
    
    def extract_text_from_pdf(self, pdf_path, temp_dir='/tmp/ocr_temp'):
        """
        Extract text from PDF using OCR
        
        Args:
            pdf_path: Path to PDF file
            temp_dir: Temporary directory for image conversion
            
        Returns:
            Extracted text as string
        """
        try:
            # Create temp directory if it doesn't exist
            os.makedirs(temp_dir, exist_ok=True)
            
            # Convert PDF to images
            images = convert_from_path(pdf_path, dpi=300)
            
            all_text = []
            
            # Process each page
            for i, image in enumerate(images):
                # Save temporary image
                temp_image_path = os.path.join(temp_dir, f'page_{i}.png')
                image.save(temp_image_path, 'PNG')
                
                # Extract text from image
                page_text = self.extract_text_from_image(temp_image_path)
                all_text.append(page_text)
                
                # Clean up temp file
                os.remove(temp_image_path)
            
            return '\n\n'.join(all_text)
        except Exception as e:
            print(f"Error extracting text from PDF: {e}")
            return ""
    
    def extract_clinical_values(self, text):
        """
        Extract clinical values from OCR text using regex patterns
        
        Args:
            text: Raw OCR text
            
        Returns:
            Dictionary of extracted clinical values
        """
        extracted_data = {}
        
        # Normalize text (lowercase for pattern matching)
        text_lower = text.lower()
        
        # Extract each clinical value
        for field_name, pattern in self.CLINICAL_PATTERNS.items():
            match = re.search(pattern, text_lower, re.IGNORECASE)
            if match:
                try:
                    # Get the numeric value
                    value_str = match.group(1).replace(',', '')
                    value = float(value_str)
                    
                    # Store extracted value
                    extracted_data[field_name] = {
                        'value': value,
                        'raw_match': match.group(0),
                        'is_normal': self._is_value_normal(field_name, value)
                    }
                except (ValueError, IndexError) as e:
                    print(f"Error parsing {field_name}: {e}")
                    continue
        
        return extracted_data
    
    def _is_value_normal(self, field_name, value):
        """
        Check if extracted value is within normal range
        
        Args:
            field_name: Name of clinical field
            value: Extracted value
            
        Returns:
            Boolean indicating if value is normal
        """
        if field_name in self.NORMAL_RANGES:
            min_val, max_val = self.NORMAL_RANGES[field_name]
            return min_val <= value <= max_val
        return None  # Unknown range
    
    def identify_test_type(self, text):
        """
        Identify the type of lab test from text
        
        Args:
            text: OCR extracted text
            
        Returns:
            Test type string (CBC, LFT, RFT, etc.)
        """
        text_lower = text.lower()
        
        if 'complete blood count' in text_lower or 'cbc' in text_lower:
            return 'Complete Blood Count (CBC)'
        elif 'liver function' in text_lower or 'lft' in text_lower:
            return 'Liver Function Test (LFT)'
        elif 'kidney function' in text_lower or 'renal function' in text_lower or 'rft' in text_lower:
            return 'Kidney Function Test (RFT)'
        elif 'lipid profile' in text_lower or 'cholesterol' in text_lower:
            return 'Lipid Profile'
        elif 'cardiac' in text_lower or 'troponin' in text_lower:
            return 'Cardiac Panel'
        elif 'pulmonary function' in text_lower or 'spirometry' in text_lower:
            return 'Pulmonary Function Test (PFT)'
        else:
            return 'General Lab Report'
    
    def extract_test_date(self, text):
        """
        Extract test date from lab report
        
        Args:
            text: OCR extracted text
            
        Returns:
            Date string or None
        """
        # Common date patterns
        date_patterns = [
            r'date[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
            r'(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
            r'(\d{4}[/-]\d{1,2}[/-]\d{1,2})',
        ]
        
        for pattern in date_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return match.group(1)
        
        return None
    
    def process_lab_report(self, file_path):
        """
        Complete processing pipeline for lab report
        
        Args:
            file_path: Path to lab report file (PDF or image)
            
        Returns:
            Dictionary with extracted data and metadata
        """
        file_extension = os.path.splitext(file_path)[1].lower()
        
        # Extract text based on file type
        if file_extension == '.pdf':
            raw_text = self.extract_text_from_pdf(file_path)
        elif file_extension in ['.jpg', '.jpeg', '.png', '.tiff']:
            raw_text = self.extract_text_from_image(file_path)
        else:
            return {
                'success': False,
                'error': f'Unsupported file format: {file_extension}'
            }
        
        if not raw_text:
            return {
                'success': False,
                'error': 'No text could be extracted from the document'
            }
        
        # Extract clinical values
        clinical_values = self.extract_clinical_values(raw_text)
        
        # Identify test type
        test_type = self.identify_test_type(raw_text)
        
        # Extract test date
        test_date = self.extract_test_date(raw_text)
        
        # Calculate confidence score based on how many values were extracted
        expected_values = {
            'Complete Blood Count (CBC)': 4,
            'Liver Function Test (LFT)': 5,
            'Kidney Function Test (RFT)': 4,
            'Lipid Profile': 4,
            'Cardiac Panel': 4,
        }
        
        expected_count = expected_values.get(test_type, 5)
        extracted_count = len(clinical_values)
        confidence = min((extracted_count / expected_count) * 100, 100)
        
        return {
            'success': True,
            'raw_text': raw_text,
            'test_type': test_type,
            'test_date': test_date,
            'clinical_values': clinical_values,
            'ocr_confidence': round(confidence, 2),
            'extracted_count': extracted_count,
            'processed_at': datetime.utcnow().isoformat()
        }
    
    def validate_extracted_data(self, clinical_values):
        """
        Validate extracted clinical data
        
        Args:
            clinical_values: Dictionary of extracted values
            
        Returns:
            Dictionary with validation results
        """
        validation_results = {
            'is_valid': True,
            'warnings': [],
            'errors': []
        }
        
        for field_name, data in clinical_values.items():
            value = data['value']
            is_normal = data['is_normal']
            
            # Check for extreme outliers
            if value <= 0:
                validation_results['errors'].append(
                    f'{field_name}: Invalid value {value} (must be positive)'
                )
                validation_results['is_valid'] = False
            
            # Check if value is outside normal range
            if is_normal is False:
                validation_results['warnings'].append(
                    f'{field_name}: Value {value} is outside normal range'
                )
        
        return validation_results


# Singleton instance
ocr_service = OCRService()
