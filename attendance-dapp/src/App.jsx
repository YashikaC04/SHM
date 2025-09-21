import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import toast, { Toaster } from 'react-hot-toast';
import TeacherPanel from './TeacherPanel';
import StudentPanel from './StudentPanel';
import Leaderboard from './Leaderboard';
import Header from './Header';

// Contract configuration
const CONTRACT_ADDRESS = "0xYourActualDeployedContractAddress"; // Replace with actual deployed address
const CONTRACT_ABI = [
  "function markAttendance(address student) public",
  "function getPoints(address student) public view returns (uint256)",
  "function getAttendanceHistory(address student) public view returns (uint256[])",
  "function getTotalAttendance(address student) public view returns (uint256)",
  "function hasAttendedToday(address student) public view returns (bool)",
  "function getOwner() public view returns (address)",
  "function owner() public view returns (address)",
  "event AttendanceMarked(address indexed student, uint256 timestamp, uint256 points)",
  "event PointsAwarded(address indexed student, uint256 points, uint256 totalPoints)"
];

function App() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [activeTab, setActiveTab] = useState('student');
  const [isLoading, setIsLoading] = useState(false);

  // Check if MetaMask is installed
  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      const provider = new ethers.BrowserProvider(window.ethereum);
      setProvider(provider);
    } else {
      toast.error('Please install MetaMask to use this application!');
    }
  }, []);

  // Connect wallet function
  const connectWallet = async () => {
    if (!window.ethereum) {
      toast.error('Please install MetaMask!');
      return;
    }

    try {
      setIsLoading(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      
      if (accounts.length > 0) {
        const signer = await provider.getSigner();
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        setAccount(accounts[0]);
        setProvider(provider);
        setSigner(signer);
        setContract(contract);
        
        // Check if connected account is the contract owner
        try {
          const owner = await contract.getOwner();
          setIsOwner(owner.toLowerCase() === accounts[0].toLowerCase());
        } catch (error) {
          console.error('Error checking owner status:', error);
          setIsOwner(false);
        }
        
        toast.success('Wallet connected successfully!');
      }
    } catch (error) {
      console.error('Wallet connection failed:', error);
      if (error.code === 4001) {
        toast.error('Please connect your wallet to continue');
      } else {
        toast.error('Failed to connect wallet. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setContract(null);
    setIsOwner(false);
    setActiveTab('student');
    toast.success('Wallet disconnected');
  };

  // Validate Ethereum address
  const isValidAddress = (address) => {
    return ethers.isAddress(address);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#22c55e',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      
      <Header 
        account={account}
        isOwner={isOwner}
        onConnect={connectWallet}
        onDisconnect={disconnectWallet}
        isLoading={isLoading}
      />

      <main className="container mx-auto px-4 py-8">
        {!account ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center max-w-md w-full">
              <div className="text-6xl mb-4">🎓</div>
              <h2 className="text-2xl font-bold text-white mb-4">
                On-Chain Attendance & Rewards System
              </h2>
              <p className="text-white/80 mb-6">
                Connect your MetaMask wallet to start managing attendance and earning rewards on the blockchain.
              </p>
              <button
                onClick={connectWallet}
                disabled={isLoading}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Connecting...
                  </div>
                ) : (
                  'Connect MetaMask Wallet'
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
            {/* Tab Navigation */}
            <div className="flex flex-wrap justify-center mb-8">
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-1 flex">
                <button
                  onClick={() => setActiveTab('student')}
                  className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                    activeTab === 'student'
                      ? 'bg-white text-gray-900 shadow-lg'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  👨‍🎓 Student Panel
                </button>
                {isOwner && (
                  <button
                    onClick={() => setActiveTab('teacher')}
                    className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                      activeTab === 'teacher'
                        ? 'bg-white text-gray-900 shadow-lg'
                        : 'text-white hover:bg-white/10'
                    }`}
                  >
                    👨‍🏫 Teacher Panel
                  </button>
                )}
                <button
                  onClick={() => setActiveTab('leaderboard')}
                  className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                    activeTab === 'leaderboard'
                      ? 'bg-white text-gray-900 shadow-lg'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  🏆 Leaderboard
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="animate-fade-in">
              {activeTab === 'student' && (
                <StudentPanel
                  account={account}
                  contract={contract}
                  provider={provider}
                  isValidAddress={isValidAddress}
                />
              )}
              {activeTab === 'teacher' && isOwner && (
                <TeacherPanel
                  account={account}
                  contract={contract}
                  signer={signer}
                  isValidAddress={isValidAddress}
                />
              )}
              {activeTab === 'leaderboard' && (
                <Leaderboard
                  contract={contract}
                  provider={provider}
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-white/60">
        <p className="text-sm">
          Built with ❤️ using React, Ethers.js, and Solidity
        </p>
        <p className="text-xs mt-2">
          Make sure you're connected to the correct network
        </p>
      </footer>
    </div>
  );
}

export default App;