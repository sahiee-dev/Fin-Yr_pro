import Web3 from 'web3';

// Ganache local blockchain configuration
const GANACHE_URL = 'http://localhost:8545';
const NETWORK_ID = 5777;

class Web3Service {
    constructor() {
        this.web3 = null;
        this.contract = null;
        this.accounts = [];
        this.currentAccount = null;
    }

    // Initialize Web3 connection
    async init() {
        try {
            // Connect to Ganache
            this.web3 = new Web3(new Web3.providers.HttpProvider(GANACHE_URL));

            // Check connection
            const isConnected = await this.web3.eth.net.isListening();
            if (!isConnected) {
                throw new Error('Cannot connect to Ganache blockchain');
            }

            // Get accounts
            this.accounts = await this.web3.eth.getAccounts();
            this.currentAccount = this.accounts[0];

            console.log('✅ Connected to Ganache blockchain');
            console.log('📍 Network ID:', NETWORK_ID);
            console.log('👤 Available accounts:', this.accounts.length);
            console.log('💰 Current account:', this.currentAccount);

            return true;
        } catch (error) {
            console.error('❌ Web3 initialization failed:', error);
            return false;
        }
    }

    // Load smart contract
    async loadContract(contractAddress, contractABI) {
        try {
            this.contract = new this.web3.eth.Contract(contractABI, contractAddress);
            console.log('✅ Smart contract loaded at:', contractAddress);
            return this.contract;
        } catch (error) {
            console.error('❌ Contract loading failed:', error);
            return null;
        }
    }

    // Get current block number
    async getCurrentBlock() {
        try {
            return await this.web3.eth.getBlockNumber();
        } catch (error) {
            console.error('Error getting block number:', error);
            return 0;
        }
    }

    // Get gas price
    async getGasPrice() {
        try {
            const gasPrice = await this.web3.eth.getGasPrice();
            return this.web3.utils.fromWei(gasPrice, 'gwei');
        } catch (error) {
            console.error('Error getting gas price:', error);
            return '0';
        }
    }

    // Get account balance
    async getBalance(address) {
        try {
            const balance = await this.web3.eth.getBalance(address);
            return this.web3.utils.fromWei(balance, 'ether');
        } catch (error) {
            console.error('Error getting balance:', error);
            return '0';
        }
    }

    // Send transaction
    async sendTransaction(method, params, from) {
        try {
            const gas = await method.estimateGas({ from });
            const gasPrice = await this.web3.eth.getGasPrice();

            const receipt = await method.send({
                from: from || this.currentAccount,
                gas,
                gasPrice
            });

            console.log('✅ Transaction successful:', receipt.transactionHash);
            return receipt;
        } catch (error) {
            console.error('❌ Transaction failed:', error);
            throw error;
        }
    }

    // Call contract method (read-only)
    async callMethod(method) {
        try {
            return await method.call();
        } catch (error) {
            console.error('❌ Method call failed:', error);
            throw error;
        }
    }

    // Get transaction receipt
    async getTransactionReceipt(txHash) {
        try {
            return await this.web3.eth.getTransactionReceipt(txHash);
        } catch (error) {
            console.error('Error getting transaction receipt:', error);
            return null;
        }
    }

    // Generate new account (for simulation)
    generateAccount() {
        return this.web3.eth.accounts.create();
    }

    // Convert to Wei
    toWei(amount, unit = 'ether') {
        return this.web3.utils.toWei(amount.toString(), unit);
    }

    // Convert from Wei
    fromWei(amount, unit = 'ether') {
        return this.web3.utils.fromWei(amount.toString(), unit);
    }

    // Check if address is valid
    isValidAddress(address) {
        return this.web3.utils.isAddress(address);
    }

    // Get network status
    async getNetworkStatus() {
        try {
            const [blockNumber, gasPrice, peerCount] = await Promise.all([
                this.getCurrentBlock(),
                this.getGasPrice(),
                this.web3.eth.net.getPeerCount()
            ]);

            return {
                connected: true,
                blockNumber,
                gasPrice,
                peerCount,
                networkId: NETWORK_ID
            };
        } catch (error) {
            return {
                connected: false,
                blockNumber: 0,
                gasPrice: '0',
                peerCount: 0,
                networkId: 0
            };
        }
    }
}

// Export singleton instance
const web3Service = new Web3Service();
export default web3Service;
