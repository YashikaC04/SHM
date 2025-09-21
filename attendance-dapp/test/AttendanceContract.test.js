const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AttendanceContract", function () {
  let attendanceContract;
  let owner;
  let student1;
  let student2;

  beforeEach(async function () {
    [owner, student1, student2] = await ethers.getSigners();
    
    const AttendanceContract = await ethers.getContractFactory("AttendanceContract");
    attendanceContract = await AttendanceContract.deploy();
    await attendanceContract.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await attendanceContract.getOwner()).to.equal(owner.address);
    });

    it("Should set the correct points per attendance", async function () {
      expect(await attendanceContract.POINTS_PER_ATTENDANCE()).to.equal(10);
    });
  });

  describe("Marking Attendance", function () {
    it("Should allow owner to mark attendance", async function () {
      await expect(attendanceContract.markAttendance(student1.address))
        .to.emit(attendanceContract, "AttendanceMarked")
        .withArgs(student1.address, await ethers.provider.getBlockNumber(), 10);
    });

    it("Should not allow non-owner to mark attendance", async function () {
      await expect(
        attendanceContract.connect(student1).markAttendance(student2.address)
      ).to.be.revertedWith("Only the owner can perform this action");
    });

    it("Should not allow marking attendance for zero address", async function () {
      await expect(
        attendanceContract.markAttendance(ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid student address");
    });

    it("Should not allow owner to mark their own attendance", async function () {
      await expect(
        attendanceContract.markAttendance(owner.address)
      ).to.be.revertedWith("Owner cannot mark their own attendance");
    });

    it("Should award points when attendance is marked", async function () {
      await attendanceContract.markAttendance(student1.address);
      expect(await attendanceContract.getPoints(student1.address)).to.equal(10);
    });

    it("Should update total attendance count", async function () {
      await attendanceContract.markAttendance(student1.address);
      expect(await attendanceContract.getTotalAttendance(student1.address)).to.equal(1);
    });
  });

  describe("Getting Points", function () {
    it("Should return 0 points for new student", async function () {
      expect(await attendanceContract.getPoints(student1.address)).to.equal(0);
    });

    it("Should return correct points after attendance", async function () {
      await attendanceContract.markAttendance(student1.address);
      expect(await attendanceContract.getPoints(student1.address)).to.equal(10);
    });
  });

  describe("Attendance History", function () {
    it("Should track attendance history", async function () {
      await attendanceContract.markAttendance(student1.address);
      const history = await attendanceContract.getAttendanceHistory(student1.address);
      expect(history.length).to.equal(1);
    });

    it("Should check if student attended today", async function () {
      expect(await attendanceContract.hasAttendedToday(student1.address)).to.be.false;
      
      await attendanceContract.markAttendance(student1.address);
      expect(await attendanceContract.hasAttendedToday(student1.address)).to.be.true;
    });
  });

  describe("Ownership", function () {
    it("Should allow owner to transfer ownership", async function () {
      await attendanceContract.transferOwnership(student1.address);
      expect(await attendanceContract.getOwner()).to.equal(student1.address);
    });

    it("Should not allow non-owner to transfer ownership", async function () {
      await expect(
        attendanceContract.connect(student1).transferOwnership(student2.address)
      ).to.be.revertedWith("Only the owner can perform this action");
    });

    it("Should not allow transferring to zero address", async function () {
      await expect(
        attendanceContract.transferOwnership(ethers.ZeroAddress)
      ).to.be.revertedWith("New owner cannot be zero address");
    });
  });
});
