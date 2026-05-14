# Secure Aggregation Protocols For Federated Learning using Blockchain

This project implements a decentralized Federated Learning (FL) architecture integrating Blockchain technology and Smart Contracts. It aims to address the vulnerabilities of traditional centralized FL, specifically focusing on Byzantine fault tolerance (defending against malicious data poisoning) and eliminating the single point of failure.

## Project Structure

- **`Project_Report.md`**: The comprehensive academic report outlining the theory, architecture, mathematical analysis, and detailed results of the proposed Blockchain-Federated Learning (BC-FL) system.
- **`simulate_fl_blockchain.js`**: The functional codebase that simulates the Blockchain and Smart Contract logic. It demonstrates the reputation-based filtering system dynamically locking out malicious nodes from the network.

## Running the Simulation

The simulation is built using Node.js and uses the modern ES Module standard. 

### Prerequisites
- Node.js installed on your system.

### Execution
Run the following command in your terminal to start the simulation:
```bash
node simulate_fl_blockchain.js
```

### Understanding the Output
When you run the simulation, you will observe 10 communication rounds of Federated Learning:
1. **Total Clients:** 20 nodes total (14 benign, 6 malicious).
2. **Anomaly Detection:** Malicious nodes attempt to poison the model, but their gradients deviate from the norm.
3. **Reputation Penalty:** The Smart Contract lowers the trust score of the 6 malicious nodes.
4. **Lockout:** By Round 4, the malicious nodes' trust score drops below the `0.5` threshold. They are permanently banned (`Valid Malicious Nodes Remaining: 0`).
5. **Secure Aggregation:** The remaining 14 honest nodes continue to train the model securely, and a new hash is added to the blockchain each round.

## Key Features

1. **Smart Contract Verification:** Automatically calculates vector norms of submitted gradients to identify poisoning attacks.
2. **Reputation System:** Maintains a trust score for every client, rewarding honest behavior and heavily penalizing malicious inputs.
3. **Immutable Blockchain Ledger:** Every successfully aggregated global model is hashed and stored in a simulated blockchain to ensure transparency and prevent tampering.

---
*Created for advanced research in Secure Collaborative AI.*
