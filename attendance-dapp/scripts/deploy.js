const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Starting deployment of AttendanceContract...");

  // Get the contract factory
  const AttendanceContract = await ethers.getContractFactory("AttendanceContract");

  // Deploy the contract
  console.log("📝 Deploying contract...");
  const attendanceContract = await AttendanceContract.deploy();

  // Wait for deployment to complete
  await attendanceContract.waitForDeployment();

  const contractAddress = await attendanceContract.getAddress();
  const owner = await attendanceContract.getOwner();

  console.log("✅ Contract deployed successfully!");
  console.log("📍 Contract Address:", contractAddress);
  console.log("👤 Owner Address:", owner);
  console.log("🌐 Network:", await ethers.provider.getNetwork().then(n => n.name));

  // Verify deployment
  console.log("\n🔍 Verifying deployment...");
  const pointsPerAttendance = await attendanceContract.POINTS_PER_ATTENDANCE();
  console.log("✅ Points per attendance:", pointsPerAttendance.toString());

  console.log("\n📋 Next steps:");
  console.log("1. Copy the contract address above");
  console.log("2. Update CONTRACT_ADDRESS in src/App.jsx");
  console.log("3. Verify the contract on block explorer (optional)");
  console.log("4. Test the application with the deployed contract");

  return {
    contractAddress,
    owner,
    pointsPerAttendance: pointsPerAttendance.toString()
  };
}

// Execute deployment
main()
  .then((result) => {
    console.log("\n🎉 Deployment completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
