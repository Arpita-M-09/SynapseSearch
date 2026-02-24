/**
 * SQLite database connection
 */
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "synapse.db");

export const db = new Database(dbPath);

// Create table if not exists
db.exec(`
  CREATE TABLE IF NOT EXISTS entity (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    tags TEXT NOT NULL,
    date TEXT NOT NULL,
    priority_weight REAL NOT NULL DEFAULT 0.5,
    pdf_path TEXT,
    related_ids TEXT NOT NULL
  )
`);

const ENTITIES = [
  { id: "T001", title: "Quantum Encryption Technology", description: "Advanced quantum key distribution system using entangled photon pairs for unbreakable encryption in high-security communications networks.", category: "Technology", tags: '["quantum","encryption","cybersecurity","photonics"]', date: "2025-03-15", priority_weight: 0.95, pdf_path: "T001", related_ids: '["P001","PUB001","E001","C001"]' },
  { id: "T002", title: "Neural Architecture Search Engine", description: "Automated machine learning system that designs optimal neural network architectures for specific tasks using evolutionary algorithms.", category: "Technology", tags: '["AI","machine learning","neural networks","AutoML"]', date: "2025-01-20", priority_weight: 0.9, pdf_path: "T002", related_ids: '["P002","PUB002","E002","C002"]' },
  { id: "T003", title: "Federated Learning Framework", description: "Privacy-preserving distributed machine learning framework enabling model training across decentralized edge devices without sharing raw data.", category: "Technology", tags: '["federated learning","privacy","distributed computing","edge AI"]', date: "2024-11-08", priority_weight: 0.85, pdf_path: "T003", related_ids: '["P003","PUB003","E003","C001"]' },
  { id: "T004", title: "Blockchain Supply Chain Tracker", description: "Decentralized ledger system providing end-to-end traceability for global supply chains with smart contract automation.", category: "Technology", tags: '["blockchain","supply chain","smart contracts","traceability"]', date: "2024-09-22", priority_weight: 0.78, pdf_path: "T004", related_ids: '["P004","E004","C003"]' },
  { id: "T005", title: "Natural Language Understanding Engine", description: "Deep learning-powered NLU system capable of contextual intent recognition, entity extraction, and sentiment analysis across 40+ languages.", category: "Technology", tags: '["NLP","deep learning","AI","language processing"]', date: "2025-02-10", priority_weight: 0.92, pdf_path: "T005", related_ids: '["P005","PUB004","E002","C002"]' },
  { id: "T006", title: "Edge Computing Inference Accelerator", description: "Hardware-software co-designed inference engine optimized for running large AI models on resource-constrained edge devices.", category: "Technology", tags: '["edge computing","inference","AI hardware","optimization"]', date: "2024-12-05", priority_weight: 0.82, pdf_path: "T006", related_ids: '["P006","E005","C004"]' },
  { id: "T007", title: "Generative Adversarial Network Platform", description: "Enterprise platform for training and deploying GANs for synthetic data generation, image enhancement, and creative content.", category: "Technology", tags: '["GAN","generative AI","deep learning","synthetic data"]', date: "2025-01-30", priority_weight: 0.88, pdf_path: "T007", related_ids: '["PUB005","E002","C002"]' },
  { id: "P001", title: "Quantum Key Distribution Method", description: "Patent for a novel QKD protocol achieving 99.97% key rate efficiency using satellite-based entangled photon relay systems.", category: "Patent", tags: '["quantum","encryption","patent","QKD"]', date: "2024-08-12", priority_weight: 0.93, pdf_path: "P001", related_ids: '["T001","E001","C001"]' },
  { id: "P002", title: "Adaptive Neural Network Optimization", description: "Patented method for dynamically adjusting neural network hyperparameters during training using reinforcement learning feedback loops.", category: "Patent", tags: '["neural networks","optimization","AI","reinforcement learning"]', date: "2024-06-30", priority_weight: 0.87, pdf_path: "P002", related_ids: '["T002","E002","C002"]' },
  { id: "P003", title: "Privacy-Preserving Data Aggregation", description: "Patent for secure multi-party computation protocol enabling aggregate analytics over encrypted datasets without decryption.", category: "Patent", tags: '["privacy","encryption","MPC","data aggregation"]', date: "2024-10-18", priority_weight: 0.84, pdf_path: "P003", related_ids: '["T003","E003","C001"]' },
  { id: "P004", title: "Smart Contract Verification System", description: "Automated formal verification tool for detecting vulnerabilities in blockchain smart contracts before deployment.", category: "Patent", tags: '["blockchain","smart contracts","verification","security"]', date: "2024-07-25", priority_weight: 0.76, pdf_path: "P004", related_ids: '["T004","E004","C003"]' },
  { id: "P005", title: "Contextual Query Understanding Method", description: "Patent for multi-turn conversational AI system maintaining context across complex dialogue chains for enterprise search.", category: "Patent", tags: '["NLP","conversational AI","search","context"]', date: "2025-01-05", priority_weight: 0.89, pdf_path: "P005", related_ids: '["T005","E002","C002"]' },
  { id: "P006", title: "Low-Power Neural Processing Unit", description: "Patent for specialized NPU architecture achieving 10x energy efficiency improvement for on-device AI inference.", category: "Patent", tags: '["hardware","NPU","edge AI","energy efficiency"]', date: "2024-11-20", priority_weight: 0.8, pdf_path: "P006", related_ids: '["T006","E005","C004"]' },
  { id: "PUB001", title: "Advances in Quantum Cryptography", description: "Comprehensive survey of post-quantum cryptographic algorithms and their implementation challenges in real-world communication systems.", category: "Publication", tags: '["quantum","cryptography","survey","post-quantum"]', date: "2025-02-28", priority_weight: 0.91, pdf_path: "PUB001", related_ids: '["T001","P001","E001"]' },
  { id: "PUB002", title: "Efficient Neural Architecture Search", description: "Research paper proposing a weight-sharing strategy that reduces NAS computation cost by 1000x while maintaining search quality.", category: "Publication", tags: '["NAS","neural networks","efficiency","machine learning"]', date: "2024-12-15", priority_weight: 0.86, pdf_path: "PUB002", related_ids: '["T002","P002","E002"]' },
  { id: "PUB003", title: "Federated Learning at Scale", description: "Empirical study of federated learning convergence properties across heterogeneous device populations with non-IID data distributions.", category: "Publication", tags: '["federated learning","distributed systems","convergence","non-IID"]', date: "2024-10-30", priority_weight: 0.83, pdf_path: "PUB003", related_ids: '["T003","P003","E003"]' },
  { id: "PUB004", title: "Transformer Models for Semantic Search", description: "Novel dual-encoder transformer architecture achieving state-of-the-art results on semantic retrieval benchmarks across multiple domains.", category: "Publication", tags: '["transformers","semantic search","NLP","retrieval"]', date: "2025-01-18", priority_weight: 0.9, pdf_path: "PUB004", related_ids: '["T005","P005","E002"]' },
  { id: "PUB005", title: "Synthetic Data Generation with GANs", description: "Framework for generating high-fidelity tabular and image synthetic data for training ML models in data-scarce domains.", category: "Publication", tags: '["GAN","synthetic data","data augmentation","machine learning"]', date: "2024-09-10", priority_weight: 0.79, pdf_path: "PUB005", related_ids: '["T007","E002"]' },
  { id: "E001", title: "Dr. Elena Vasquez", description: "Principal Research Scientist specializing in quantum information theory and cryptographic protocol design with 15+ years experience.", category: "Employee", tags: '["quantum","cryptography","research","PhD"]', date: "2018-03-01", priority_weight: 0.94, pdf_path: "E001", related_ids: '["T001","P001","PUB001","C001"]' },
  { id: "E002", title: "Prof. James Chen", description: "Chief AI Scientist leading the machine learning research division, with 200+ publications and 30+ patents in deep learning.", category: "Employee", tags: '["AI","machine learning","deep learning","research leader"]', date: "2016-06-15", priority_weight: 0.96, pdf_path: "E002", related_ids: '["T002","T005","T007","P002","P005","PUB002","PUB004","PUB005","C002"]' },
  { id: "E003", title: "Dr. Sarah Kim", description: "Senior Privacy Engineer focused on differential privacy, secure computation, and privacy-preserving machine learning systems.", category: "Employee", tags: '["privacy","security","federated learning","engineering"]', date: "2019-09-10", priority_weight: 0.85, pdf_path: "E003", related_ids: '["T003","P003","PUB003","C001"]' },
  { id: "E004", title: "Marcus Thompson", description: "Blockchain Solutions Architect designing enterprise-grade distributed ledger systems for Fortune 500 supply chain operations.", category: "Employee", tags: '["blockchain","architecture","enterprise","supply chain"]', date: "2020-01-20", priority_weight: 0.77, pdf_path: "E004", related_ids: '["T004","P004","C003"]' },
  { id: "E005", title: "Dr. Aisha Patel", description: "Hardware Engineering Lead designing next-generation neural processing units for edge AI deployment in IoT devices.", category: "Employee", tags: '["hardware","NPU","edge computing","IoT"]', date: "2019-04-05", priority_weight: 0.81, pdf_path: "E005", related_ids: '["T006","P006","C004"]' },
  { id: "C001", title: "QuantumShield Inc.", description: "Enterprise quantum security company providing post-quantum encryption solutions for government and financial institutions.", category: "Company", tags: '["quantum","security","enterprise","fintech"]', date: "2015-06-01", priority_weight: 0.92, pdf_path: "C001", related_ids: '["T001","T003","P001","P003","E001","E003"]' },
  { id: "C002", title: "DeepMind Dynamics", description: "AI research and product company building foundational models for natural language understanding, computer vision, and autonomous systems.", category: "Company", tags: '["AI","deep learning","research","products"]', date: "2014-01-15", priority_weight: 0.97, pdf_path: "C002", related_ids: '["T002","T005","T007","P002","P005","E002"]' },
  { id: "C003", title: "ChainLink Solutions", description: "Blockchain-as-a-service provider offering supply chain transparency, digital identity, and decentralized finance solutions.", category: "Company", tags: '["blockchain","BaaS","DeFi","identity"]', date: "2017-08-20", priority_weight: 0.75, pdf_path: "C003", related_ids: '["T004","P004","E004"]' },
  { id: "C004", title: "EdgeCore Systems", description: "Semiconductor startup designing ultra-efficient AI accelerator chips for autonomous vehicles, robotics, and smart city infrastructure.", category: "Company", tags: '["hardware","semiconductors","AI chips","edge computing"]', date: "2019-11-10", priority_weight: 0.8, pdf_path: "C004", related_ids: '["T006","P006","E005"]' },
];

export function ensureSeeded() {
  const count = db.prepare("SELECT COUNT(*) as c FROM entity").get();
  if (count.c === 0) {
    const insert = db.prepare("INSERT INTO entity (id, title, description, category, tags, date, priority_weight, pdf_path, related_ids) VALUES (@id, @title, @description, @category, @tags, @date, @priority_weight, @pdf_path, @related_ids)");
    for (const e of ENTITIES) insert.run(e);
  }
}

/**
 * Get all entities from database
 */
export function getAllEntities() {
  ensureSeeded();
  return db.prepare("SELECT * FROM entity").all();
}

/**
 * Get entity by ID
 */
export function getEntityById(id) {
  ensureSeeded();
  return db.prepare("SELECT * FROM entity WHERE id = ?").get(id) || null;
}
