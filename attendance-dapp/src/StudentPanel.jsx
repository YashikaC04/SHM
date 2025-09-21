import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';

const StudentPanel = ({ account, contract, provider, isValidAddress }) => {
  const [points, setPoints] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [totalAttendance, setTotalAttendance] = useState(0);
  const [hasAttendedToday, setHasAttendedToday] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [studentAddress, setStudentAddress] = useState('');

  // Set student address to connected account by default
  useEffect(() => {
    if (account) {
      setStudentAddress(account);
    }
  }, [account]);

  // Fetch student data
  const fetchStudentData = async () => {
    if (!contract || !studentAddress || !isValidAddress(studentAddress)) {
      return;
    }

    try {
      setIsLoading(true);
      
      // Fetch all data in parallel
      const [pointsResult, historyResult, totalResult, todayResult] = await Promise.all([
        contract.getPoints(studentAddress),
        contract.getAttendanceHistory(studentAddress),
        contract.getTotalAttendance(studentAddress),
        contract.hasAttendedToday(studentAddress)
      ]);

      setPoints(pointsResult.toString());
      setAttendanceHistory(historyResult);
      setTotalAttendance(totalResult.toString());
      setHasAttendedToday(todayResult);

    } catch (error) {
      console.error('Error fetching student data:', error);
      toast.error('Failed to fetch student data');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-fetch data when student address changes
  useEffect(() => {
    fetchStudentData();
  }, [studentAddress, contract]);

  const formatTimestamp = (timestamp) => {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
      <div className="flex items-center space-x-3 mb-6">
        <div className="text-3xl">👨‍🎓</div>
        <div>
          <h2 className="text-2xl font-bold text-white">Student Panel</h2>
          <p className="text-white/70">View your attendance and rewards</p>
        </div>
      </div>

      {/* Student Address Input */}
      <div className="mb-6">
        <label className="block text-white font-medium mb-2">
          Student Wallet Address
        </label>
        <div className="flex space-x-2">
          <input
            type="text"
            value={studentAddress}
            onChange={(e) => setStudentAddress(e.target.value)}
            placeholder="Enter student wallet address"
            className="flex-1 px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={fetchStudentData}
            disabled={!isValidAddress(studentAddress) || isLoading}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              'Refresh'
            )}
          </button>
        </div>
        {studentAddress && !isValidAddress(studentAddress) && (
          <p className="text-red-400 text-sm mt-1">Please enter a valid Ethereum address</p>
        )}
      </div>

      {studentAddress && isValidAddress(studentAddress) && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Points Card */}
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Total Points</p>
                <p className="text-2xl font-bold">
                  {points !== null ? points : '...'}
                </p>
              </div>
              <div className="text-2xl">🏆</div>
            </div>
          </div>

          {/* Attendance Count */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Total Attendance</p>
                <p className="text-2xl font-bold">
                  {totalAttendance !== 0 ? totalAttendance : '...'}
                </p>
              </div>
              <div className="text-2xl">📅</div>
            </div>
          </div>

          {/* Today's Status */}
          <div className={`rounded-xl p-4 text-white ${
            hasAttendedToday 
              ? 'bg-gradient-to-br from-green-500 to-green-600' 
              : 'bg-gradient-to-br from-orange-500 to-orange-600'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Today's Status</p>
                <p className="text-lg font-bold">
                  {hasAttendedToday ? 'Present' : 'Absent'}
                </p>
              </div>
              <div className="text-2xl">
                {hasAttendedToday ? '✅' : '❌'}
              </div>
            </div>
          </div>

          {/* Address Display */}
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Wallet</p>
                <p className="text-sm font-mono">
                  {formatAddress(studentAddress)}
                </p>
              </div>
              <div className="text-2xl">👤</div>
            </div>
          </div>
        </div>
      )}

      {/* Attendance History */}
      {attendanceHistory.length > 0 && (
        <div className="bg-white/5 rounded-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <span className="mr-2">📊</span>
            Attendance History
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {attendanceHistory.map((timestamp, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-white/10 rounded-lg p-3"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-white font-medium">
                      {formatTimestamp(timestamp)}
                    </p>
                    <p className="text-white/60 text-sm">
                      +10 points awarded
                    </p>
                  </div>
                </div>
                <div className="text-green-400 font-bold">+10</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {studentAddress && isValidAddress(studentAddress) && attendanceHistory.length === 0 && !isLoading && (
        <div className="text-center py-8">
          <div className="text-4xl mb-4">📝</div>
          <p className="text-white/70">No attendance records found for this student.</p>
        </div>
      )}
    </div>
  );
};

export default StudentPanel;
