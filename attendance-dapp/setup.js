#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🎓 On-Chain Attendance & Rewards System Setup');
console.log('==============================================\n');

// Check if package.json exists
if (!fs.existsSync('package.json')) {
  console.error('❌ package.json not found. Please run this script from the project root directory.');
  process.exit(1);
}

console.log('✅ Project structure detected');
console.log('📦 Installing dependencies...\n');

// Create .env.example file
const envExample = `# Environment Variables for Attendance DApp
# Copy this file to .env and fill in your values

# Private key for deployment (without 0x prefix)
PRIVATE_KEY=your_private_key_here

# RPC URLs for different networks
GOERLI_URL=https://goerli.infura.io/v3/your_project_id
SEPOLIA_URL=https://sepolia.infura.io/v3/your_project_id

# Etherscan API key for contract verification
ETHERSCAN_API_KEY=your_etherscan_api_key

# Gas reporting (optional)
REPORT_GAS=true
`;

if (!fs.existsSync('.env.example')) {
  fs.writeFileSync('.env.example', envExample);
  console.log('✅ Created .env.example file');
}

// Create .gitignore if it doesn't exist
const gitignore = `# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Build outputs
dist/
build/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Hardhat
cache/
artifacts/
typechain/
typechain-types/

# Coverage
coverage/
.nyc_output/

# Logs
logs/
*.log
`;

if (!fs.existsSync('.gitignore')) {
  fs.writeFileSync('.gitignore', gitignore);
  console.log('✅ Created .gitignore file');
}

console.log('\n🚀 Setup Instructions:');
console.log('=====================');
console.log('1. Install dependencies:');
console.log('   npm install');
console.log('');
console.log('2. Install Hardhat dependencies:');
console.log('   npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox');
console.log('');
console.log('3. Copy environment file:');
console.log('   cp .env.example .env');
console.log('   # Edit .env with your actual values');
console.log('');
console.log('4. Compile smart contracts:');
console.log('   npm run compile');
console.log('');
console.log('5. Start local development:');
console.log('   npm run node  # In one terminal');
console.log('   npm run deploy:local  # In another terminal');
console.log('');
console.log('6. Update contract address in src/App.jsx');
console.log('');
console.log('7. Start the frontend:');
console.log('   npm run dev');
console.log('');
console.log('📚 For more information, see README.md');
console.log('');
console.log('🎉 Setup complete! Happy coding!');
