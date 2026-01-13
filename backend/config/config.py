import os
from datetime import timedelta

class Config:
    # Database configuration
    SQLALCHEMY_DATABASE_URI = 'sqlite:///app.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # JWT configuration
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
    
    # Blockchain configuration
    GANACHE_URL = 'http://127.0.0.1:8545'
    ORGAN_DONATION_CONTRACT_ADDRESS = os.getenv('ORGAN_DONATION_CONTRACT_ADDRESS', '0x38CAf95e81b204C03EDc664d3b9dBAC0B6C057c8')
    
    # Other settings
    DEBUG = True
    SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key')
    
    # CORS config
    CORS_HEADERS = 'Content-Type' 