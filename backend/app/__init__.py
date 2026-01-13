from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config.config import Config
import os

db = SQLAlchemy()
jwt = JWTManager()

# Set a consistent secret key for JWT
JWT_SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key')

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Add JWT secret key to app config
    app.config['JWT_SECRET_KEY'] = JWT_SECRET_KEY

    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    
    # Configure CORS for all routes with all origins
    CORS(app, resources={r"/*": {
        "origins": "*",
        "allow_headers": ["Content-Type", "Authorization", "Access-Control-Allow-Credentials"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "supports_credentials": True
    }})

    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.blockchain import blockchain_bp
    from app.routes.hospital import hospital_bp
    from app.routes.donor import donor_bp
    from app.routes.patient import patient_bp
    from app.routes.lab_reports import lab_reports_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(hospital_bp, url_prefix='/api/hospital')
    app.register_blueprint(donor_bp, url_prefix='/api/donor')
    app.register_blueprint(patient_bp, url_prefix='/api/patient')
    app.register_blueprint(blockchain_bp, url_prefix='/api/blockchain')
    app.register_blueprint(lab_reports_bp, url_prefix='/api/lab-reports')

    # Create database tables
    with app.app_context():
        db.create_all()

    return app