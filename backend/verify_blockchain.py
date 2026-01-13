#!/usr/bin/env python3
"""
Blockchain Connection Verification Script
Tests connection to Ganache and smart contract
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.services.blockchain_service import blockchain_service

def verify_blockchain():
    """Verify blockchain connection and contract"""
    print("🔍 Verifying Blockchain Connection...")
    print("=" * 50)
    
    # Check connection
    if not blockchain_service.is_connected():
        print("❌ Not connected to Ganache")
        print("   Make sure Ganache is running: ./start-blockchain.sh")
        return False
    
    print("✅ Connected to Ganache blockchain")
    
    # Get network info
    try:
        block_number = blockchain_service.get_current_block()
        gas_price = blockchain_service.get_gas_price()
        
        print(f"📍 Current Block: {block_number}")
        print(f"⛽ Gas Price: {gas_price} Gwei")
        
        if blockchain_service.contract:
            print(f"📝 Contract Address: {blockchain_service.contract_address}")
            print("✅ Smart contract loaded successfully")
        else:
            print("⚠️  Smart contract not loaded")
            print("   Run: ./deploy-contract.sh")
            return False
        
        print("\n" + "=" * 50)
        print("✅ ALL CHECKS PASSED!")
        print("=" * 50)
        print("\n🚀 Ready to start backend:")
        print("   cd backend && python3 run.py")
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == '__main__':
    success = verify_blockchain()
    sys.exit(0 if success else 1)
