"""
Enhanced Blockchain Service with Real Web3 Integration
Connects to Ganache local blockchain
"""

from web3 import Web3
from web3.middleware import geth_poa_middleware
import json
import os
from pathlib import Path

# Ganache Configuration
GANACHE_URL = os.getenv('GANACHE_URL', 'http://localhost:8545')
NETWORK_ID = 5777

class BlockchainService:
    def __init__(self):
        self.w3 = None
        self.contract = None
        self.contract_address = None
        self.contract_abi = None
        self.default_account = None
        
    def connect(self):
        """Connect to Ganache blockchain"""
        try:
            self.w3 = Web3(Web3.HTTPProvider(GANACHE_URL))
            
            # Add PoA middleware for Ganache
            self.w3.middleware_onion.inject(geth_poa_middleware, layer=0)
            
            if not self.w3.is_connected():
                print("❌ Failed to connect to Ganache")
                return False
            
            # Get default account
            accounts = self.w3.eth.accounts
            if accounts:
                self.default_account = accounts[0]
            
            print(f"✅ Connected to Ganache blockchain")
            print(f"📍 Network ID: {self.w3.eth.chain_id}")
            print(f"🔢 Current Block: {self.w3.eth.block_number}")
            print(f"👤 Default Account: {self.default_account}")
            
            return True
        except Exception as e:
            print(f"❌ Blockchain connection error: {e}")
            return False
    
    def load_contract(self, contract_address=None, abi_path=None):
        """Load smart contract"""
        try:
            # Load contract address
            if contract_address:
                self.contract_address = contract_address
            else:
                self.contract_address = os.getenv('ORGAN_DONATION_CONTRACT_ADDRESS')
            
            if not self.contract_address:
                print("⚠️ Contract address not set")
                return False
            
            # Load ABI
            if abi_path:
                with open(abi_path, 'r') as f:
                    contract_data = json.load(f)
                    self.contract_abi = contract_data['abi']
            else:
                # Try to load from build directory
                build_path = Path(__file__).parent.parent / 'build' / 'contracts' / 'OrganDonation.json'
                if build_path.exists():
                    with open(build_path, 'r') as f:
                        contract_data = json.load(f)
                        self.contract_abi = contract_data['abi']
                else:
                    print("⚠️ Contract ABI not found")
                    return False
            
            # Create contract instance
            self.contract = self.w3.eth.contract(
                address=self.contract_address,
                abi=self.contract_abi
            )
            
            print(f"✅ Contract loaded at: {self.contract_address}")
            return True
        except Exception as e:
            print(f"❌ Contract loading error: {e}")
            return False
    
    def register_donor_on_chain(self, donor_id, name, blood_group, age):
        """Register donor on blockchain"""
        try:
            if not self.contract:
                return None
            
            tx_hash = self.contract.functions.registerDonor(
                donor_id,
                name,
                blood_group,
                age
            ).transact({'from': self.default_account})
            
            receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
            
            print(f"✅ Donor registered on blockchain: {receipt.transactionHash.hex()}")
            return receipt.transactionHash.hex()
        except Exception as e:
            print(f"❌ Donor registration failed: {e}")
            return None
    
    def register_patient_on_chain(self, patient_id, name, blood_group, organ_needed):
        """Register patient on blockchain"""
        try:
            if not self.contract:
                return None
            
            tx_hash = self.contract.functions.registerPatient(
                patient_id,
                name,
                blood_group,
                organ_needed
            ).transact({'from': self.default_account})
            
            receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
            
            print(f"✅ Patient registered on blockchain: {receipt.transactionHash.hex()}")
            return receipt.transactionHash.hex()
        except Exception as e:
            print(f"❌ Patient registration failed: {e}")
            return None
    
    def record_donation_on_chain(self, donation_id, donor_id, organ_type):
        """Record donation on blockchain"""
        try:
            if not self.contract:
                return None
            
            tx_hash = self.contract.functions.recordDonation(
                donation_id,
                donor_id,
                organ_type
            ).transact({'from': self.default_account})
            
            receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
            
            print(f"✅ Donation recorded on blockchain: {receipt.transactionHash.hex()}")
            return receipt.transactionHash.hex()
        except Exception as e:
            print(f"❌ Donation recording failed: {e}")
            return None
    
    def record_transplantation_on_chain(self, transplant_id, donor_id, patient_id, organ_type):
        """Record transplantation on blockchain"""
        try:
            if not self.contract:
                return None
            
            tx_hash = self.contract.functions.recordTransplantation(
                transplant_id,
                donor_id,
                patient_id,
                organ_type
            ).transact({'from': self.default_account})
            
            receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
            
            print(f"✅ Transplantation recorded on blockchain: {receipt.transactionHash.hex()}")
            return receipt.transactionHash.hex()
        except Exception as e:
            print(f"❌ Transplantation recording failed: {e}")
            return None
    
    def get_current_block(self):
        """Get current block number"""
        try:
            return self.w3.eth.block_number
        except:
            return 0
    
    def get_gas_price(self):
        """Get current gas price in Gwei"""
        try:
            gas_price_wei = self.w3.eth.gas_price
            return self.w3.from_wei(gas_price_wei, 'gwei')
        except:
            return 0
    
    def get_transaction_receipt(self, tx_hash):
        """Get transaction receipt"""
        try:
            return self.w3.eth.get_transaction_receipt(tx_hash)
        except:
            return None
    
    def is_connected(self):
        """Check if connected to blockchain"""
        return self.w3 and self.w3.is_connected()

# Global blockchain service instance
blockchain_service = BlockchainService()

# Initialize on import
if blockchain_service.connect():
    blockchain_service.load_contract()
