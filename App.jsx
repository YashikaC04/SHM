import { useState } from "react";
import { ethers } from "ethers";

// ✅ Replace this with your actual deployed contract address
const CONTRACT_ADDRESS = "0xYourActualDeployedContractAddress";

// ✅ ABI based on your smart contract
const CONTRACT_ABI = [
  "function markAttendance(address student) public",
  "function getPoints(address student) public view returns (uint)"
];

function App() {
  const [account, setAccount] = useState(null);
  const [points, setPoints] = useState(null);
  const [studentAddress, setStudentAddress] = useState("");

  // 🔌 Connect MetaMask wallet
  async function connectWallet() {
    if (!window.ethereum) {
      alert("Please install MetaMask!");
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
    } catch (error) {
      console.error("Wallet connection failed:", error);
    }
  }

  // 📝 Mark attendance
  async function markAttendance() {
    if (!account) {
      alert("Please connect your wallet first!");
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const tx = await contract.markAttendance(studentAddress);
      await tx.wait();
      alert("Attendance marked successfully!");
    } catch (error) {
      console.error("Error marking attendance:", error);
      alert("Transaction failed!");
    }
  }

  // 📊 Get student points
  async function getPoints() {
    if (!account) {
      alert("Please connect your wallet first!");
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
      const result = await contract.getPoints(studentAddress);
      setPoints(result.toString());
    } catch (error) {
      console.error("Error fetching points:", error);
      alert("Failed to fetch points");
    }
  }

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>📚 Attendance DApp</h1>

      <button onClick={connectWallet}>
        {account ? `Connected: ${account.slice(0, 6)}...${account.slice(-4)}` : "Connect Wallet"}
      </button>

      <div style={{ marginTop: "1rem" }}>
        <input
          type="text"
          placeholder="Enter student address"
          value={studentAddress}
          onChange={(e) => setStudentAddress(e.target.value)}
          style={{ padding: "0.5rem", width: "300px" }}
        />
      </div>

      <div style={{ marginTop: "1rem" }}>
        <button onClick={markAttendance} style={{ marginRight: "1rem" }}>
          ✅ Mark Attendance
        </button>
        <button onClick={getPoints}>📊 Get Points</button>
      </div>

      {points !== null && (
        <div style={{ marginTop: "1rem" }}>
          <strong>Points:</strong> {points}
        </div>
      )}
    </div>
  );
}

export default App;


