import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';

const TeacherPanel = ({ account, contract, signer, isValidAddress }) => {
  const [studentAddress, setStudentAddress] = useState('');
  const [isMarkingAttendance, setIsMarkingAttendance] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [gasEstimate, setGasEstimate] = useState(null);

  // Listen for contract events
  useEffect(() => {
    if (!contract) return;

    const handleAttendanceMarked = (student, timestamp, points, event) => {
      const newTransaction = {
        student,
        timestamp: timestamp.toString(),
        points: points.toString(),
        txHash: event.transactionHash,
        blockNumber: event.blockNumber
      };
      
      setRecentTransactions(prev => [newTransaction, ...prev.slice(0, 9)]); // Keep last 10
      toast.success(`Attendance marked for ${student.slice(0, 6)}...${student.slice(-4)}`);
    };

    const handlePointsAwarded = (student, points, totalPoints, event) => {
      console.log(`Points awarded: ${points} to ${student}, total: ${totalPoints}`);
    };

    // Set up event listeners
    contract.on('AttendanceMarked', handleAttendanceMarked);
    contract.on('PointsAwarded', handlePointsAwarded);

    return () => {
      contract.off('AttendanceMarked', handleAttendanceMarked);
      contract.off('PointsAwarded', handlePointsAwarded);
    };
  }, [contract]);

  // Estimate gas for marking attendance
  const estimateGas = async () => {
    if (!contract || !studentAddress || !isValidAddress(studentAddress)) {
      setGasEstimate(null);
      return;
    }

    try {
      const gasEstimate = await contract.markAttendance.estimateGas(studentAddress);
      setGasEstimate(gasEstimate.toString());
    } catch (error) {
      console.error('Gas estimation failed:', error);
      setGasEstimate('Unable to estimate');
    }
  };

  // Auto-estimate gas when address changes
  useEffect(() => {
    estimateGas();
  }, [studentAddress, contract]);

  const markAttendance = async () => {
    if (!contract || !signer) {
      toast.error('Contract or signer not available');
      return;
    }

    if (!studentAddress) {
      toast.error('Please enter a student address');
      return;
    }

    if (!isValidAddress(studentAddress)) {
      toast.error('Please enter a valid Ethereum address');
      return;
    }

    if (studentAddress.toLowerCase() === account.toLowerCase()) {
      toast.error('You cannot mark your own attendance');
      return;
    }

    try {
      setIsMarkingAttendance(true);
      
      // Get current gas price
      const feeData = await signer.provider.getFeeData();
      const gasPrice = feeData.gasPrice;
      
      // Estimate gas limit
      const estimatedGas = await contract.markAttendance.estimateGas(studentAddress);
      
      // Add 20% buffer to gas limit
      const gasLimit = (estimatedGas * 120n) / 100n;

      toast.loading('Marking attendance...', { id: 'marking-attendance' });

      const tx = await contract.markAttendance(studentAddress, {
        gasLimit: gasLimit,
        gasPrice: gasPrice
      });

      toast.loading('Waiting for confirmation...', { id: 'marking-attendance' });
      
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        toast.success('Attendance marked successfully!', { id: 'marking-attendance' });
        setStudentAddress(''); // Clear the input
        setGasEstimate(null);
      } else {
        toast.error('Transaction failed', { id: 'marking-attendance' });
      }

    } catch (error) {
      console.error('Error marking attendance:', error);
      
      if (error.code === 4001) {
        toast.error('Transaction rejected by user', { id: 'marking-attendance' });
      } else if (error.message.includes('Attendance already marked')) {
        toast.error('This student has already been marked present today', { id: 'marking-attendance' });
      } else if (error.message.includes('Invalid student address')) {
        toast.error('Invalid student address', { id: 'marking-attendance' });
      } else if (error.message.includes('gas')) {
        toast.error('Transaction failed due to gas issues. Please try again.', { id: 'marking-attendance' });
      } else {
        toast.error('Failed to mark attendance. Please try again.', { id: 'marking-attendance' });
      }
    } finally {
      setIsMarkingAttendance(false);
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
      <div className="flex items-center space-x-3 mb-6">
        <div className="text-3xl">👨‍🏫</div>
        <div>
          <h2 className="text-2xl font-bold text-white">Teacher Panel</h2>
          <p className="text-white/70">Mark student attendance and manage rewards</p>
        </div>
      </div>

      {/* Mark Attendance Section */}
      <div className="bg-white/5 rounded-xl p-6 mb-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          <span className="mr-2">✅</span>
          Mark Attendance
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-white font-medium mb-2">
              Student Wallet Address
            </label>
            <input
              type="text"
              value={studentAddress}
              onChange={(e) => setStudentAddress(e.target.value)}
              placeholder="Enter student's wallet address (0x...)"
              className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {studentAddress && !isValidAddress(studentAddress) && (
              <p className="text-red-400 text-sm mt-1">Please enter a valid Ethereum address</p>
            )}
            {studentAddress && isValidAddress(studentAddress) && gasEstimate && (
              <p className="text-blue-400 text-sm mt-1">
                Estimated gas: {gasEstimate} units
              </p>
            )}
          </div>

          <button
            onClick={markAttendance}
            disabled={!studentAddress || !isValidAddress(studentAddress) || isMarkingAttendance}
            className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isMarkingAttendance ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Marking Attendance...
              </div>
            ) : (
              <div className="flex items-center justify-center">
                <span className="mr-2">✅</span>
                Mark Attendance (+10 Points)
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Your Role</p>
              <p className="text-lg font-bold">Teacher</p>
            </div>
            <div className="text-2xl">👨‍🏫</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Points per Attendance</p>
              <p className="text-lg font-bold">10</p>
            </div>
            <div className="text-2xl">🏆</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">Recent Actions</p>
              <p className="text-lg font-bold">{recentTransactions.length}</p>
            </div>
            <div className="text-2xl">📊</div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      {recentTransactions.length > 0 && (
        <div className="bg-white/5 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <span className="mr-2">📋</span>
            Recent Attendance Records
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {recentTransactions.map((tx, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-white/10 rounded-lg p-3"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    ✓
                  </div>
                  <div>
                    <p className="text-white font-medium">
                      {formatAddress(tx.student)}
                    </p>
                    <p className="text-white/60 text-sm">
                      {formatTimestamp(tx.timestamp)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-green-400 font-bold">+{tx.points}</div>
                  <div className="text-white/50 text-xs">
                    Block: {tx.blockNumber}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-500/20 border border-blue-400/30 rounded-xl p-4 mt-6">
        <h4 className="text-blue-200 font-semibold mb-2">📝 Instructions:</h4>
        <ul className="text-blue-100 text-sm space-y-1">
          <li>• Enter the student's wallet address to mark their attendance</li>
          <li>• Each attendance mark awards 10 points to the student</li>
          <li>• Students can only be marked present once per day</li>
          <li>• All transactions are recorded on the blockchain</li>
        </ul>
      </div>
    </div>
  );
};

export default TeacherPanel;
