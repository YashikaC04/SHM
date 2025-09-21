# 🎓 On-Chain Attendance & Rewards System

A full-stack web application that uses Ethereum blockchain to manage student attendance and reward points. Built with React.js, Solidity, and MetaMask integration.

## ✨ Features

### 🎯 Core Functionality
- **Blockchain-based Attendance**: Mark student attendance on Ethereum blockchain
- **Reward Points System**: Automatically award 10 points per attendance
- **MetaMask Integration**: Seamless wallet connection and transaction signing
- **Real-time Updates**: Live attendance tracking and point updates

### 👨‍🏫 Teacher Panel
- Mark attendance for students by wallet address
- View recent attendance records
- Gas estimation and transaction management
- Owner-only access controls

### 👨‍🎓 Student Panel
- View personal attendance history
- Check current reward points
- See total attendance count
- Real-time status updates

### 🏆 Leaderboard
- Rank students by points or attendance count
- Search individual student performance
- Real-time leaderboard updates
- Beautiful ranking display with medals

### 🎨 UI/UX Features
- Modern, responsive design with Tailwind CSS
- Glassmorphism effects and smooth animations
- Mobile-friendly interface
- Toast notifications for user feedback
- Dark theme with gradient backgrounds

## 🛠️ Tech Stack

### Frontend
- **React.js** - UI framework
- **Tailwind CSS** - Styling and responsive design
- **Ethers.js** - Ethereum blockchain interaction
- **React Hot Toast** - Notifications
- **Vite** - Build tool and dev server

### Backend/Smart Contract
- **Solidity** - Smart contract language
- **Hardhat** - Development environment
- **Ethereum** - Blockchain platform

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MetaMask browser extension
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd attendance-dapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Hardhat dependencies** (for smart contract development)
   ```bash
   npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## 📋 Smart Contract Deployment

### Local Development

1. **Start local Hardhat network**
   ```bash
   npx hardhat node
   ```

2. **Deploy contract to local network**
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```

3. **Update contract address**
   Copy the deployed contract address and update `CONTRACT_ADDRESS` in `src/App.jsx`

### Testnet Deployment

1. **Configure environment variables**
   Create a `.env` file:
   ```
   PRIVATE_KEY=your_private_key_here
   GOERLI_URL=your_infura_or_alchemy_url
   ETHERSCAN_API_KEY=your_etherscan_api_key
   ```

2. **Deploy to Goerli testnet**
   ```bash
   npx hardhat run scripts/deploy.js --network goerli
   ```

3. **Deploy to Shardeum testnet**
   ```bash
   npx hardhat run scripts/deploy.js --network shardeum
   ```

## 🔧 Configuration

### Contract Configuration
Update the contract address and ABI in `src/App.jsx`:

```javascript
const CONTRACT_ADDRESS = "0xYourActualDeployedContractAddress";
```

### Network Configuration
Add your preferred networks in `hardhat.config.js`:

```javascript
networks: {
  your_network: {
    url: "YOUR_RPC_URL",
    accounts: [process.env.PRIVATE_KEY],
    chainId: YOUR_CHAIN_ID
  }
}
```

## 📱 Usage Guide

### For Students
1. **Connect Wallet**: Click "Connect MetaMask Wallet"
2. **View Dashboard**: See your points, attendance count, and history
3. **Check Status**: View today's attendance status
4. **Leaderboard**: See your ranking among other students

### For Teachers
1. **Connect as Owner**: Use the wallet that deployed the contract
2. **Mark Attendance**: Enter student wallet address and click "Mark Attendance"
3. **View Records**: See recent attendance transactions
4. **Manage Students**: Track all student activities

## 🔒 Security Features

- **Owner-only Functions**: Only contract owner can mark attendance
- **Address Validation**: Prevents invalid wallet addresses
- **Duplicate Prevention**: Students can only be marked present once per day
- **Gas Optimization**: Efficient contract design with gas estimation
- **Input Validation**: Comprehensive validation for all inputs

## 🎯 Smart Contract Functions

### Public Functions
- `markAttendance(address student)` - Mark attendance for a student (owner only)
- `getPoints(address student)` - Get points for a student
- `getAttendanceHistory(address student)` - Get attendance history
- `getTotalAttendance(address student)` - Get total attendance count
- `hasAttendedToday(address student)` - Check if student attended today

### Events
- `AttendanceMarked` - Emitted when attendance is marked
- `PointsAwarded` - Emitted when points are awarded

## 🚨 Important Notes

### Gas Considerations
- Each attendance mark costs gas (varies by network)
- Gas estimation is provided before transactions
- Consider gas costs when marking attendance for many students

### Network Requirements
- Ensure you're connected to the correct network
- Have sufficient ETH for gas fees
- Use testnets for development and testing

### Security Best Practices
- Never share your private keys
- Always verify contract addresses
- Use hardware wallets for production
- Test thoroughly on testnets first

## 🐛 Troubleshooting

### Common Issues

1. **"Please install MetaMask"**
   - Install MetaMask browser extension
   - Refresh the page

2. **"Transaction failed"**
   - Check if you have sufficient ETH for gas
   - Ensure you're on the correct network
   - Try increasing gas limit

3. **"Only the owner can perform this action"**
   - Make sure you're using the owner wallet
   - Check if the contract address is correct

4. **"Attendance already marked for today"**
   - Each student can only be marked present once per day
   - Wait for the next day to mark again

### Getting Help
- Check the browser console for error messages
- Verify your MetaMask connection
- Ensure contract is deployed and address is correct

## 🔮 Future Enhancements

- [ ] Multi-class support
- [ ] Custom point values
- [ ] Attendance analytics dashboard
- [ ] Mobile app version
- [ ] Integration with learning management systems
- [ ] NFT rewards for milestones
- [ ] Automated attendance via QR codes

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the smart contract documentation

---

**Built with ❤️ using React, Ethers.js, and Solidity**

*Make sure you're connected to the correct network and have MetaMask installed!*