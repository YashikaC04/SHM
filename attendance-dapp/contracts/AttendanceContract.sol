// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title AttendanceContract
 * @dev A smart contract for managing student attendance and reward points
 * @author Your Name
 */
contract AttendanceContract {
    // State variables
    address public owner;
    uint256 public constant POINTS_PER_ATTENDANCE = 10;
    
    // Student data structures
    struct Student {
        uint256 points;
        uint256 totalAttendance;
        uint256[] attendanceHistory;
        mapping(uint256 => bool) dailyAttendance; // date => attended
    }
    
    // Mappings
    mapping(address => Student) public students;
    mapping(address => bool) public isStudent;
    
    // Events
    event AttendanceMarked(address indexed student, uint256 timestamp, uint256 points);
    event PointsAwarded(address indexed student, uint256 points, uint256 totalPoints);
    event StudentRegistered(address indexed student);
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can perform this action");
        _;
    }
    
    modifier validStudent(address student) {
        require(student != address(0), "Invalid student address");
        require(student != msg.sender, "Cannot mark your own attendance");
        _;
    }
    
    // Constructor
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * @dev Get the contract owner
     * @return The address of the contract owner
     */
    function getOwner() public view returns (address) {
        return owner;
    }
    
    /**
     * @dev Mark attendance for a student (only owner can call this)
     * @param student The address of the student
     */
    function markAttendance(address student) public onlyOwner validStudent(student) {
        uint256 today = block.timestamp / 1 days;
        
        // Check if student has already been marked present today
        require(!students[student].dailyAttendance[today], "Attendance already marked for today");
        
        // Mark attendance for today
        students[student].dailyAttendance[today] = true;
        
        // Update student data
        students[student].points += POINTS_PER_ATTENDANCE;
        students[student].totalAttendance += 1;
        students[student].attendanceHistory.push(block.timestamp);
        
        // Mark as registered student
        if (!isStudent[student]) {
            isStudent[student] = true;
            emit StudentRegistered(student);
        }
        
        // Emit events
        emit AttendanceMarked(student, block.timestamp, POINTS_PER_ATTENDANCE);
        emit PointsAwarded(student, POINTS_PER_ATTENDANCE, students[student].points);
    }
    
    /**
     * @dev Get points for a student
     * @param student The address of the student
     * @return The total points of the student
     */
    function getPoints(address student) public view returns (uint256) {
        return students[student].points;
    }
    
    /**
     * @dev Get attendance history for a student
     * @param student The address of the student
     * @return Array of timestamps when attendance was marked
     */
    function getAttendanceHistory(address student) public view returns (uint256[] memory) {
        return students[student].attendanceHistory;
    }
    
    /**
     * @dev Get total attendance count for a student
     * @param student The address of the student
     * @return The total number of attendances
     */
    function getTotalAttendance(address student) public view returns (uint256) {
        return students[student].totalAttendance;
    }
    
    /**
     * @dev Check if a student has attended today
     * @param student The address of the student
     * @return True if the student attended today, false otherwise
     */
    function hasAttendedToday(address student) public view returns (bool) {
        uint256 today = block.timestamp / 1 days;
        return students[student].dailyAttendance[today];
    }
    
    /**
     * @dev Check if a student has attended on a specific date
     * @param student The address of the student
     * @param date The date to check (timestamp / 1 days)
     * @return True if the student attended on that date, false otherwise
     */
    function hasAttendedOnDate(address student, uint256 date) public view returns (bool) {
        return students[student].dailyAttendance[date];
    }
    
    /**
     * @dev Get student information
     * @param student The address of the student
     * @return points The total points of the student
     * @return totalAttendance The total number of attendances
     * @return attendanceCount The number of attendance records
     */
    function getStudentInfo(address student) public view returns (
        uint256 points,
        uint256 totalAttendance,
        uint256 attendanceCount
    ) {
        Student storage s = students[student];
        return (s.points, s.totalAttendance, s.attendanceHistory.length);
    }
    
    /**
     * @dev Check if an address is a registered student
     * @param student The address to check
     * @return True if the address is a registered student, false otherwise
     */
    function isRegisteredStudent(address student) public view returns (bool) {
        return isStudent[student];
    }
    
    /**
     * @dev Get the number of days since the first attendance
     * @param student The address of the student
     * @return The number of days since first attendance, or 0 if never attended
     */
    function getDaysSinceFirstAttendance(address student) public view returns (uint256) {
        if (students[student].attendanceHistory.length == 0) {
            return 0;
        }
        
        uint256 firstAttendance = students[student].attendanceHistory[0];
        uint256 daysSince = (block.timestamp - firstAttendance) / 1 days;
        return daysSince;
    }
    
    /**
     * @dev Calculate attendance percentage for a student
     * @param student The address of the student
     * @return The attendance percentage (0-100), or 0 if never attended
     */
    function getAttendancePercentage(address student) public view returns (uint256) {
        if (students[student].attendanceHistory.length == 0) {
            return 0;
        }
        
        uint256 daysSinceFirst = getDaysSinceFirstAttendance(student);
        if (daysSinceFirst == 0) {
            return 100; // Attended on the first day
        }
        
        uint256 totalDays = daysSinceFirst + 1; // Include the first day
        uint256 attendedDays = students[student].totalAttendance;
        
        return (attendedDays * 100) / totalDays;
    }
    
    /**
     * @dev Emergency function to transfer ownership (only owner)
     * @param newOwner The address of the new owner
     */
    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "New owner cannot be zero address");
        owner = newOwner;
    }
    
    /**
     * @dev Get contract information
     * @return contractOwner The address of the contract owner
     * @return pointsPerAttendance The points awarded per attendance
     * @return totalStudents The number of registered students
     */
    function getContractInfo() public view returns (
        address contractOwner,
        uint256 pointsPerAttendance,
        uint256 totalStudents
    ) {
        // Note: This is a simplified version. In a real implementation,
        // you might want to maintain a separate counter for total students
        return (owner, POINTS_PER_ATTENDANCE, 0);
    }
}
