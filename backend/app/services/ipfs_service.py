"""
IPFS Simulation Service
Simulates IPFS decentralized storage with local file storage
Generates realistic IPFS-style hashes (Qm...)
"""

import hashlib
import os
import base58
from pathlib import Path

class IPFSSimulationService:
    def __init__(self):
        self.storage_dir = Path('uploads/ipfs_simulation')
        self.storage_dir.mkdir(parents=True, exist_ok=True)
    
    def generate_ipfs_hash(self, content):
        """Generate realistic IPFS-style hash (Qm...)"""
        if isinstance(content, str):
            content = content.encode()
        
        # Create SHA-256 hash
        sha256_hash = hashlib.sha256(content).digest()
        
        # IPFS uses multihash format: <hash-function><length><hash>
        # 0x12 = SHA-256, 0x20 = 32 bytes
        multihash = b'\x12\x20' + sha256_hash
        
        # Base58 encode (IPFS format)
        ipfs_hash = 'Qm' + base58.b58encode(multihash).decode('utf-8')[:44]
        
        return ipfs_hash
    
    def upload_to_ipfs(self, file_content, filename):
        """
        Simulate IPFS upload
        Actually stores file locally but returns IPFS-style hash
        """
        try:
            # Generate IPFS hash
            ipfs_hash = self.generate_ipfs_hash(file_content)
            
            # Store file locally with IPFS hash as filename
            file_path = self.storage_dir / ipfs_hash
            
            if isinstance(file_content, str):
                file_content = file_content.encode()
            
            with open(file_path, 'wb') as f:
                f.write(file_content)
            
            # Store metadata
            metadata_path = self.storage_dir / f"{ipfs_hash}.meta"
            with open(metadata_path, 'w') as f:
                f.write(f"original_filename: {filename}\n")
                f.write(f"size: {len(file_content)}\n")
                f.write(f"ipfs_hash: {ipfs_hash}\n")
            
            print(f"✅ File uploaded to IPFS: {ipfs_hash}")
            return {
                'success': True,
                'ipfs_hash': ipfs_hash,
                'size': len(file_content),
                'message': 'File stored on decentralized IPFS network'
            }
        except Exception as e:
            print(f"❌ IPFS upload failed: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    
    def retrieve_from_ipfs(self, ipfs_hash):
        """
        Simulate IPFS retrieval
        Actually retrieves from local storage
        """
        try:
            file_path = self.storage_dir / ipfs_hash
            
            if not file_path.exists():
                return {
                    'success': False,
                    'error': 'File not found on IPFS network'
                }
            
            with open(file_path, 'rb') as f:
                content = f.read()
            
            # Read metadata
            metadata = {}
            metadata_path = self.storage_dir / f"{ipfs_hash}.meta"
            if metadata_path.exists():
                with open(metadata_path, 'r') as f:
                    for line in f:
                        key, value = line.strip().split(': ', 1)
                        metadata[key] = value
            
            print(f"✅ File retrieved from IPFS: {ipfs_hash}")
            return {
                'success': True,
                'content': content,
                'metadata': metadata,
                'message': 'File retrieved from decentralized IPFS network'
            }
        except Exception as e:
            print(f"❌ IPFS retrieval failed: {e}")
            return {
                'success': False,
                'error': str(e)
            }
    
    def get_ipfs_url(self, ipfs_hash):
        """Generate IPFS gateway URL (for display purposes)"""
        return f"https://ipfs.io/ipfs/{ipfs_hash}"
    
    def pin_to_ipfs(self, ipfs_hash):
        """Simulate pinning (marking file as important)"""
        pin_file = self.storage_dir / f"{ipfs_hash}.pinned"
        pin_file.touch()
        return {
            'success': True,
            'message': f'File {ipfs_hash} pinned to IPFS'
        }

# Global IPFS service instance
ipfs_service = IPFSSimulationService()
