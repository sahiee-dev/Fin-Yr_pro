"""
Email Notification Service
Uses Gmail SMTP (free tier) for sending notifications
"""

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from datetime import datetime

class EmailService:
    def __init__(self):
        self.smtp_server = "smtp.gmail.com"
        self.smtp_port = 587
        self.sender_email = os.getenv('SMTP_EMAIL', 'organchain.system@gmail.com')
        self.sender_password = os.getenv('SMTP_PASSWORD', '')
        self.enabled = bool(self.sender_password)
    
    def send_email(self, to_email, subject, body_html):
        """Send email notification"""
        if not self.enabled:
            print(f"📧 Email notification (not sent - SMTP not configured):")
            print(f"   To: {to_email}")
            print(f"   Subject: {subject}")
            return {'success': False, 'message': 'SMTP not configured'}
        
        try:
            message = MIMEMultipart("alternative")
            message["Subject"] = subject
            message["From"] = self.sender_email
            message["To"] = to_email
            
            html_part = MIMEText(body_html, "html")
            message.attach(html_part)
            
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.sender_email, self.sender_password)
                server.sendmail(self.sender_email, to_email, message.as_string())
            
            print(f"✅ Email sent to {to_email}")
            return {'success': True, 'message': 'Email sent successfully'}
        except Exception as e:
            print(f"❌ Email sending failed: {e}")
            return {'success': False, 'error': str(e)}
    
    def send_donor_approval_email(self, donor_email, donor_name):
        """Send email when donor is approved"""
        subject = "🎉 Your Donor Profile Has Been Approved - OrganChain"
        body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px;">
                <h2 style="color: #4CAF50;">Congratulations, {donor_name}!</h2>
                <p>Your organ donor profile has been approved by our medical team.</p>
                <p><strong>What's Next?</strong></p>
                <ul>
                    <li>You can now submit organ donations</li>
                    <li>Your profile is recorded on the blockchain</li>
                    <li>You'll be notified when a match is found</li>
                </ul>
                <p style="margin-top: 30px;">
                    <a href="http://localhost:5173/donor/dashboard" 
                       style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
                        View Your Dashboard
                    </a>
                </p>
                <p style="margin-top: 30px; color: #666; font-size: 12px;">
                    This is an automated message from OrganChain - Blockchain-Based Organ Donation System
                </p>
            </div>
        </body>
        </html>
        """
        return self.send_email(donor_email, subject, body)
    
    def send_match_notification_email(self, patient_email, patient_name, organ_type, donor_blood_group):
        """Send email when a match is found"""
        subject = "🎯 Organ Match Found! - OrganChain"
        body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px;">
                <h2 style="color: #2196F3;">Great News, {patient_name}!</h2>
                <p><strong>A compatible organ donor has been found!</strong></p>
                <div style="background-color: #E3F2FD; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p><strong>Organ Type:</strong> {organ_type}</p>
                    <p><strong>Blood Group:</strong> {donor_blood_group}</p>
                    <p><strong>Status:</strong> Match Confirmed on Blockchain</p>
                </div>
                <p>The hospital will contact you shortly with next steps for the transplantation procedure.</p>
                <p style="margin-top: 30px;">
                    <a href="http://localhost:5173/patient/dashboard" 
                       style="background-color: #2196F3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
                        View Match Details
                    </a>
                </p>
                <p style="margin-top: 30px; color: #666; font-size: 12px;">
                    This is an automated message from OrganChain - Blockchain-Based Organ Donation System
                </p>
            </div>
        </body>
        </html>
        """
        return self.send_email(patient_email, subject, body)
    
    def send_donation_approved_email(self, donor_email, donor_name, organ_type):
        """Send email when donation is approved"""
        subject = "✅ Your Organ Donation Has Been Approved - OrganChain"
        body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 10px;">
                <h2 style="color: #4CAF50;">Donation Approved!</h2>
                <p>Dear {donor_name},</p>
                <p>Your {organ_type} donation has been medically approved and recorded on the blockchain.</p>
                <p><strong>Next Steps:</strong></p>
                <ul>
                    <li>Your donation is now in the matching pool</li>
                    <li>We'll notify you when a compatible patient is found</li>
                    <li>All records are securely stored on the blockchain</li>
                </ul>
                <p style="margin-top: 30px; color: #666; font-size: 12px;">
                    This is an automated message from OrganChain
                </p>
            </div>
        </body>
        </html>
        """
        return self.send_email(donor_email, subject, body)

# Global email service instance
email_service = EmailService()
