// simulate_fl_blockchain.js
import crypto from 'crypto';
class Client {
    constructor(clientId, isMalicious = false) {
        this.clientId = clientId;
        this.isMalicious = isMalicious;
        this.localDataSize = Math.floor(Math.random() * 401) + 100; // 100 to 500
    }

    trainAndGetUpdate(globalWeights) {
        // Simulate local training by adding small Gaussian noise to global weights
        // If malicious, return completely corrupted weights
        let update = [];
        for (let i = 0; i < globalWeights.length; i++) {
            if (this.isMalicious) {
                update.push(5.0 + (Math.random() * 4 - 2)); // Random values around 5.0
            } else {
                update.push(globalWeights[i] + (Math.random() * 0.2 - 0.1)); // Small shift
            }

        }
        return update;
    }
}

function computeNorm(weights) {
    return Math.sqrt(weights.reduce((sum, val) => sum + val * val, 0));
}

class SmartContract {
    constructor(numClients) {
        this.reputationScores = {};
        for (let i = 0; i < numClients; i++) {
            this.reputationScores[i] = 1.0;
        }
        this.repThreshold = 0.5;
    }

    verifyAndAggregate(clientUpdates, globalWeights) {
        let validUpdates = [];
        let totalWeight = 0;

        // Simple baseline norm
        const expectedNorm = computeNorm(globalWeights);

        for (let updateObj of clientUpdates) {
            let clientId = updateObj.clientId;
            let update = updateObj.update;
            let dataSize = updateObj.dataSize;

            // Check reputation
            if (this.reputationScores[clientId] < this.repThreshold) {
                continue;
            }

            // Verify update norm
            let updateNorm = computeNorm(update);
            if (Math.abs(updateNorm - expectedNorm) > (0.5 * expectedNorm)) {
                // Anomaly detected, penalize
                this.reputationScores[clientId] *= 0.8;
                continue;
            }

            // Valid update
            validUpdates.push({ update: update, dataSize: dataSize });
            totalWeight += dataSize;

            // Reward good behavior
            this.reputationScores[clientId] = Math.min(1.0, this.reputationScores[clientId] + 0.05);
        }

        if (validUpdates.length === 0) {
            return globalWeights;
        }

        // Secure Weighted Aggregation
        let newWeights = new Array(globalWeights.length).fill(0);
        for (let updateObj of validUpdates) {
            let update = updateObj.update;
            let dataSize = updateObj.dataSize;
            for (let i = 0; i < update.length; i++) {
                newWeights[i] += update[i] * (dataSize / totalWeight);
            }
        }

        return newWeights;
    }
}


class Blockchain {
    constructor() {
        this.chain = [];
    }

    addBlock(globalWeights, roundNum) {
        const hash = crypto.createHash('sha256').update(globalWeights.toString()).digest('hex');
        const block = {
            round: roundNum,
            weightsHash: hash,
            timestamp: Date.now()
        };
        this.chain.push(block);
    }
}

function runSimulation(numClients = 20, maliciousRatio = 0.3, rounds = 10) {
    console.log(`--- Starting BC-FL Simulation ---`);
    console.log(`Total Clients: ${numClients}, Malicious Ratio: ${maliciousRatio}`);

    // Initialize global weights
    let globalWeights = [];
    for (let i = 0; i < 10; i++) {
        globalWeights.push(Math.random() * 2 - 1);
    }

    const blockchain = new Blockchain();
    const smartContract = new SmartContract(numClients);

    const numMalicious = Math.floor(numClients * maliciousRatio);
    let clients = [];
    for (let i = 0; i < numClients; i++) {
        clients.push(new Client(i, i < numMalicious));
    }

    for (let r = 0; r < rounds; r++) {
        console.log(`\nRound ${r + 1}`);
        let clientUpdates = [];

        // Local Training
        for (let client of clients) {
            let update = client.trainAndGetUpdate(globalWeights);
            clientUpdates.push({
                clientId: client.clientId,
                update: update,
                dataSize: client.localDataSize
            });
        }

        // Smart Contract Aggregation
        let newWeights = smartContract.verifyAndAggregate(clientUpdates, globalWeights);

        // Update Global Model & Blockchain
        globalWeights = newWeights;
        blockchain.addBlock(globalWeights, r + 1);

        // Log Metrics
        let activeMalicious = 0;
        for (let i = 0; i < numMalicious; i++) {
            if (smartContract.reputationScores[i] >= smartContract.repThreshold) {
                activeMalicious++;
            }
        }

        console.log(`  Valid Malicious Nodes Remaining: ${activeMalicious}`);
        console.log(`  Global Model Hash: ${blockchain.chain[blockchain.chain.length - 1].weightsHash}`);

        // Let's print out the current reputation scores roughly
        let benignScores = [];
        let malScores = [];
        for (let i = 0; i < numClients; i++) {
            if (i < numMalicious) malScores.push(smartContract.reputationScores[i].toFixed(2));
            else benignScores.push(smartContract.reputationScores[i].toFixed(2));
        }
        console.log(`  Average Malicious Trust Score: ${(malScores.reduce((a, b) => parseFloat(a) + parseFloat(b), 0) / numMalicious).toFixed(2)}`);
        console.log(`  Average Benign Trust Score: ${(benignScores.reduce((a, b) => parseFloat(a) + parseFloat(b), 0) / (numClients - numMalicious)).toFixed(2)}`);
    }

    console.log("\nSimulation Complete.");
}

runSimulation();
