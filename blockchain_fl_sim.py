import hashlib
import random
import time
import math

class Client:
    def __init__(self, client_id, is_malicious=False):
        self.client_id = client_id
        self.is_malicious = is_malicious
        self.local_data_size = random.randint(100, 500)

    def train_and_get_update(self, global_weights):
        """
        Simulate local training.
        Benign clients add small noise.
        Malicious clients return corrupted weights.
        """
        update = []
        for weight in global_weights:
            if self.is_malicious:
                # Maliciously shift the weight significantly
                update.append(5.0 + (random.uniform(-2, 2)))
            else:
                # Normal training update (small deviation)
                update.append(weight + (random.uniform(-0.1, 0.1)))
        return update

def compute_norm(weights):
    return math.sqrt(sum(w**2 for w in weights))

class SmartContract:
    def __init__(self, num_clients):
        self.reputation_scores = {i: 1.0 for i in range(num_clients)}
        self.rep_threshold = 0.5

    def verify_and_aggregate(self, client_updates, global_weights):
        valid_updates = []
        total_data_size = 0
        expected_norm = compute_norm(global_weights)

        for update_info in client_updates:
            client_id = update_info['client_id']
            update = update_info['update']
            data_size = update_info['data_size']

            # Check reputation threshold
            if self.reputation_scores[client_id] < self.rep_threshold:
                continue

            # Anomaly detection: Norm-based verification
            update_norm = compute_norm(update)
            # If the update norm deviates by more than 50% of expected, it's flagged
            if abs(update_norm - expected_norm) > (0.5 * expected_norm):
                # Penalize malicious behavior
                self.reputation_scores[client_id] *= 0.8
                continue

            # Valid update processing
            valid_updates.append({'update': update, 'data_size': data_size})
            total_data_size += data_size
            
            # Reward honest behavior
            self.reputation_scores[client_id] = min(1.0, self.reputation_scores[client_id] + 0.05)

        if not valid_updates:
            return global_weights

        # Weighted Aggregation (similar to FedAvg)
        new_weights = [0.0] * len(global_weights)
        for val_up in valid_updates:
            update = val_up['update']
            data_size = val_up['data_size']
            for i in range(len(update)):
                new_weights[i] += update[i] * (data_size / total_data_size)

        return new_weights

class Blockchain:
    def __init__(self):
        self.chain = []

    def add_block(self, global_weights, round_num):
        # Convert weights to string for hashing
        weights_str = ",".join(map(str, global_weights))
        weights_hash = hashlib.sha256(weights_str.encode()).hexdigest()
        
        block = {
            'round': round_num,
            'weights_hash': weights_hash,
            'timestamp': time.time()
        }
        self.chain.append(block)

def run_simulation(num_clients=20, malicious_ratio=0.3, rounds=10):
    print(f"--- Starting Python BC-FL Simulation ---")
    print(f"Total Clients: {num_clients}, Malicious Ratio: {malicious_ratio}")

    # Initialize global weights (10-dimensional vector)
    global_weights = [random.uniform(-1, 1) for _ in range(10)]
    
    blockchain = Blockchain()
    smart_contract = SmartContract(num_clients)
    
    num_malicious = int(num_clients * malicious_ratio)
    clients = [Client(i, is_malicious=(i < num_malicious)) for i in range(num_clients)]

    for r in range(rounds):
        print(f"\nRound {r + 1}")
        client_updates = []

        # Step 1: Local Training (Parallel simulated)
        for client in clients:
            update = client.train_and_get_update(global_weights)
            client_updates.append({
                'client_id': client.client_id,
                'update': update,
                'data_size': client.local_data_size
            })

        # Step 2: Smart Contract Aggregation and Verification
        new_weights = smart_contract.verify_and_aggregate(client_updates, global_weights)

        # Step 3: Global Update & Blockchain Recording
        global_weights = new_weights
        blockchain.add_block(global_weights, r + 1)

        # Step 4: Metrics Monitoring
        active_malicious = sum(1 for i in range(num_malicious) if smart_contract.reputation_scores[i] >= smart_contract.rep_threshold)
        latest_hash = blockchain.chain[-1]['weights_hash']
        
        mal_scores = [smart_contract.reputation_scores[i] for i in range(num_malicious)]
        benign_scores = [smart_contract.reputation_scores[i] for i in range(num_malicious, num_clients)]
        
        avg_mal = sum(mal_scores) / len(mal_scores) if mal_scores else 0
        avg_benign = sum(benign_scores) / len(benign_scores) if benign_scores else 0

        print(f"  Valid Malicious Nodes Remaining: {active_malicious}")
        print(f"  Global Model Hash: {latest_hash[:16]}...")
        print(f"  Avg Malicious Trust: {avg_mal:.2f} | Avg Benign Trust: {avg_benign:.2f}")

    print("\n--- Simulation Complete ---")
    print(f"Blockchain Ledger height: {len(blockchain.chain)}")

if __name__ == "__main__":
    run_simulation()
