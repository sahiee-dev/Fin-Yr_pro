// Blockchain Configuration
export const BLOCKCHAIN_CONFIG = {
    ganacheUrl: 'http://localhost:8545',
    networkId: 5777,
    contractAddress: '0x38CAf95e81b204C03EDc664d3b9dBAC0B6C057c8',
    networkName: 'Ganache Local',
    blockTime: 15, // seconds
    confirmationsRequired: 6
};

// Contract ABI will be loaded from build artifacts
export const getContractABI = async () => {
    try {
        const response = await fetch('/contracts/OrganDonation.json');
        const contractData = await response.json();
        return contractData.abi;
    } catch (error) {
        console.error('Error loading contract ABI:', error);
        return null;
    }
};
