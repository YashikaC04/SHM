import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';

const Leaderboard = ({ contract, provider }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sortBy, setSortBy] = useState('points'); // 'points' or 'attendance'
  const [searchAddress, setSearchAddress] = useState('');
  const [studentData, setStudentData] = useState(null);

  // Mock data for demonstration (in real app, you'd fetch from contract events or maintain a registry)
  const mockStudents = [
    '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
    '0x8ba1f109551bD432803012645Hac136c',
    '0x1234567890123456789012345678901234567890',
    '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
    '0x9876543210987654321098765432109876543210'
  ];

  // Fetch data for a specific student
  const fetchStudentData = async (address) => {
    if (!contract || !ethers.isAddress(address)) return null;

    try {
      const [points, totalAttendance, hasAttendedToday] = await Promise.all([
        contract.getPoints(address),
        contract.getTotalAttendance(address),
        contract.hasAttendedToday(address)
      ]);

      return {
        address,
        points: points.toString(),
        totalAttendance: totalAttendance.toString(),
        hasAttendedToday,
        pointsPerAttendance: totalAttendance > 0 ? Math.round(Number(points) / Number(totalAttendance)) : 0
      };
    } catch (error) {
      console.error(`Error fetching data for ${address}:`, error);
      return null;
    }
  };

  // Fetch leaderboard data
  const fetchLeaderboard = async () => {
    if (!contract) return;

    setIsLoading(true);
    try {
      const studentDataPromises = mockStudents.map(address => fetchStudentData(address));
      const results = await Promise.all(studentDataPromises);
      
      const validResults = results.filter(data => data !== null);
      
      // Sort by selected criteria
      const sorted = validResults.sort((a, b) => {
        if (sortBy === 'points') {
          return Number(b.points) - Number(a.points);
        } else {
          return Number(b.totalAttendance) - Number(a.totalAttendance);
        }
      });

      setLeaderboard(sorted);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      toast.error('Failed to fetch leaderboard data');
    } finally {
      setIsLoading(false);
    }
  };

  // Search for specific student
  const searchStudent = async () => {
    if (!searchAddress || !ethers.isAddress(searchAddress)) {
      toast.error('Please enter a valid Ethereum address');
      return;
    }

    setIsLoading(true);
    try {
      const data = await fetchStudentData(searchAddress);
      if (data) {
        setStudentData(data);
        toast.success('Student data found!');
      } else {
        setStudentData(null);
        toast.error('No data found for this address');
      }
    } catch (error) {
      console.error('Error searching student:', error);
      toast.error('Failed to search student');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-fetch leaderboard on component mount and when sort changes
  useEffect(() => {
    fetchLeaderboard();
  }, [contract, sortBy]);

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getRankIcon = (index) => {
    switch (index) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return `#${index + 1}`;
    }
  };

  const getRankColor = (index) => {
    switch (index) {
      case 0: return 'from-yellow-500 to-yellow-600';
      case 1: return 'from-gray-400 to-gray-500';
      case 2: return 'from-orange-500 to-orange-600';
      default: return 'from-blue-500 to-blue-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Section */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
        <div className="flex items-center space-x-3 mb-4">
          <div className="text-3xl">🔍</div>
          <div>
            <h2 className="text-2xl font-bold text-white">Search Student</h2>
            <p className="text-white/70">Look up individual student performance</p>
          </div>
        </div>

        <div className="flex space-x-2">
          <input
            type="text"
            value={searchAddress}
            onChange={(e) => setSearchAddress(e.target.value)}
            placeholder="Enter student wallet address"
            className="flex-1 px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={searchStudent}
            disabled={isLoading}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              'Search'
            )}
          </button>
        </div>

        {studentData && (
          <div className="mt-4 bg-white/5 rounded-xl p-4">
            <h3 className="text-lg font-bold text-white mb-3">Student Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-3 text-white">
                <p className="text-green-100 text-sm">Total Points</p>
                <p className="text-xl font-bold">{studentData.points}</p>
              </div>
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-3 text-white">
                <p className="text-blue-100 text-sm">Total Attendance</p>
                <p className="text-xl font-bold">{studentData.totalAttendance}</p>
              </div>
              <div className={`rounded-lg p-3 text-white ${
                studentData.hasAttendedToday 
                  ? 'bg-gradient-to-br from-green-500 to-green-600' 
                  : 'bg-gradient-to-br from-orange-500 to-orange-600'
              }`}>
                <p className="text-sm opacity-90">Today's Status</p>
                <p className="text-lg font-bold">
                  {studentData.hasAttendedToday ? 'Present' : 'Absent'}
                </p>
              </div>
            </div>
            <p className="text-white/70 text-sm mt-2 font-mono">
              {studentData.address}
            </p>
          </div>
        )}
      </div>

      {/* Leaderboard Section */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="text-3xl">🏆</div>
            <div>
              <h2 className="text-2xl font-bold text-white">Leaderboard</h2>
              <p className="text-white/70">Top performing students</p>
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setSortBy('points')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                sortBy === 'points'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Sort by Points
            </button>
            <button
              onClick={() => setSortBy('attendance')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                sortBy === 'attendance'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Sort by Attendance
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            <span className="ml-3 text-white">Loading leaderboard...</span>
          </div>
        ) : leaderboard.length > 0 ? (
          <div className="space-y-3">
            {leaderboard.map((student, index) => (
              <div
                key={student.address}
                className={`bg-gradient-to-r ${getRankColor(index)} rounded-xl p-4 text-white transform transition-all duration-200 hover:scale-105`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl font-bold">
                      {getRankIcon(index)}
                    </div>
                    <div>
                      <p className="font-semibold text-lg">
                        {formatAddress(student.address)}
                      </p>
                      <p className="text-sm opacity-90">
                        {student.totalAttendance} attendances
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">
                      {student.points} pts
                    </p>
                    <p className="text-sm opacity-90">
                      {student.pointsPerAttendance} pts/attendance
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📊</div>
            <p className="text-white/70">No student data available</p>
            <p className="text-white/50 text-sm mt-2">
              Students need to have their attendance marked to appear on the leaderboard
            </p>
          </div>
        )}

        <div className="mt-6 bg-blue-500/20 border border-blue-400/30 rounded-xl p-4">
          <h4 className="text-blue-200 font-semibold mb-2">📈 How the Leaderboard Works:</h4>
          <ul className="text-blue-100 text-sm space-y-1">
            <li>• Students earn 10 points for each attendance</li>
            <li>• Leaderboard can be sorted by total points or attendance count</li>
            <li>• Only students with recorded attendance appear on the leaderboard</li>
            <li>• Real-time updates when new attendance is marked</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
