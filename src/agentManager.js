import fs from 'fs/promises';
import path from 'path';
import { createAgentDatabase, createVeramoAgent, CREDENTIAL_SCHEMAS, AGENT_TYPES } from './agentConfig.js';
import crypto from 'crypto';

export class AgentManager {
  constructor() {
    this.agents = new Map();
    this.walletsDir = './data/wallets';
    this.registryFile = './data/registry.json';
  }

  // ======================================================
  // WALLET OPERATIONS
  // ======================================================
  
  async getWalletPath(agentId) {
    return path.join(this.walletsDir, agentId);
  }

  async saveToWallet(agentId, type, data, filename) {
    const walletPath = await this.getWalletPath(agentId);
    const filePath = path.join(walletPath, type, filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
  }

  async loadFromWallet(agentId, type, filename) {
    try {
      const walletPath = await this.getWalletPath(agentId);
      const filePath = path.join(walletPath, type, filename);
      const content = await fs.readFile(filePath, 'utf-8');
      return JSON.parse(content);
    } catch {
      return null;
    }
  }

  async listWalletItems(agentId, type) {
    try {
      const walletPath = await this.getWalletPath(agentId);
      const dirPath = path.join(walletPath, type);
      const files = await fs.readdir(dirPath);
      
      const items = [];
      for (const file of files) {
        if (file.endsWith('.json')) {
          const data = await this.loadFromWallet(agentId, type, file);
          items.push(data);
        }
      }
      return items;
    } catch {
      return [];
    }
  }

  // ======================================================
  // REGISTRY OPERATIONS (replaces agents.json)
  // ======================================================
  
  async loadRegistry() {
    try {
      const content = await fs.readFile(this.registryFile, 'utf-8');
      return JSON.parse(content);
    } catch {
      return [];
    }
  }

  async saveRegistry(registry) {
    await fs.mkdir(path.dirname(this.registryFile), { recursive: true });
    await fs.writeFile(this.registryFile, JSON.stringify(registry, null, 2));
  }

  async updateAgentInRegistry(agentId, updates) {
    const registry = await this.loadRegistry();
    const index = registry.findIndex(a => a.id === agentId);
    
    if (index >= 0) {
      registry[index] = { ...registry[index], ...updates };
      await this.saveRegistry(registry);
    }
  }

  // ======================================================
  // LOAD EXISTING AGENTS
  // ======================================================
  
  async loadAgents() {
    try {
      const registry = await this.loadRegistry();

      for (const data of registry) {
        await this.loadAgent(
          data.id,
          data.name,
          data.type,
          data.did,
          data.metadata
        );
      }

      return this.agents.size;
    } catch (error) {
      console.error('Error loading agents:', error.message);
      return 0;
    }
  }

  async loadAgent(id, name, type, did, metadata = {}) {
    const db = await createAgentDatabase(id);
    const veramo = await createVeramoAgent(id, db);

    // Load connections from wallet
    const connections = await this.listWalletItems(id, 'connections');
    
    // Load credentials from wallet
    const credentials = await this.listWalletItems(id, 'credentials');

    const agent = {
      id,
      name,
      type,
      did,
      agent: veramo,
      connections,
      credentials,
      metadata: {
        ...metadata,
        lastAccessed: new Date().toISOString()
      }
    };

    this.agents.set(id, agent);
    return agent;
  }

  // ======================================================
  // CREATE NEW AGENT
  // ======================================================
  
  async createAgent(name, type, metadata = {}) {
    const id = this.generateAgentId(name);

    if (this.agents.has(id)) {
      throw new Error('Agent already exists');
    }

    const agentType = AGENT_TYPES[type] || AGENT_TYPES.verifier;
    
    console.log(`\n${agentType.icon} Creating agent: ${name}...`);

    const db = await createAgentDatabase(id);
    const veramo = await createVeramoAgent(id, db);

    const identifier = await veramo.didManagerCreate({
      provider: 'did:key',
    });

    const agent = {
      id,
      name,
      type,
      did: identifier.did,
      agent: veramo,
      connections: [],
      credentials: [],
      metadata: {
        ...metadata,
        createdAt: new Date().toISOString(),
        lastAccessed: new Date().toISOString(),
        agentType: agentType.label
      }
    };

    this.agents.set(id, agent);

    // Add to registry
    const registry = await this.loadRegistry();
    registry.push({
      id,
      name,
      type,
      did: identifier.did,
      metadata: agent.metadata
    });
    await this.saveRegistry(registry);

    console.log(`✅ Created: ${name}`);
    console.log(`DID: ${identifier.did}\n`);

    return agent;
  }

  // ======================================================
  // DELETE AGENT
  // ======================================================
  
  async deleteAgent(id) {
    const agent = this.agents.get(id);
    if (!agent) return;

    // Remove from other agents' connections
    for (const other of this.agents.values()) {
      const updated = other.connections.filter(c => c.agentId !== id);
      if (updated.length !== other.connections.length) {
        other.connections = updated;
        // Update connections in wallet
        for (const conn of other.connections) {
          await this.saveToWallet(
            other.id,
            'connections',
            conn,
            `${conn.agentId}.json`
          );
        }
      }
    }

    this.agents.delete(id);

    // Remove from registry
    const registry = await this.loadRegistry();
    const filtered = registry.filter(a => a.id !== id);
    await this.saveRegistry(filtered);

    // Remove wallet directory
    try {
      const walletPath = await this.getWalletPath(id);
      await fs.rm(walletPath, { recursive: true, force: true });
    } catch {}

    console.log(`✅ Deleted ${agent.name} and removed wallet\n`);
  }

  // ======================================================
  // HELPERS
  // ======================================================
  
  generateAgentId(name) {
    const base = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const hash = crypto.createHash('md5').update(name + Date.now()).digest('hex').substring(0, 8);
    return `${base}-${hash}`;
  }

  getAgent(id) {
    return this.agents.get(id);
  }

  listAgents() {
    return [...this.agents.values()];
  }

  // ======================================================
  // CONNECT TWO AGENTS
  // ======================================================
  
  async connectAgents(id1, id2) {
    const a = this.getAgent(id1);
    const b = this.getAgent(id2);

    if (!a || !b) throw new Error('Agent not found');

    if (a.connections.some(c => c.agentId === id2)) {
      console.log('⚠️  Already connected\n');
      return;
    }

    const connectionA = {
      agentId: id2,
      name: b.name,
      did: b.did,
      type: b.type,
      establishedAt: new Date().toISOString()
    };

    const connectionB = {
      agentId: id1,
      name: a.name,
      did: a.did,
      type: a.type,
      establishedAt: new Date().toISOString()
    };

    a.connections.push(connectionA);
    b.connections.push(connectionB);

    // Save connections to wallets
    await this.saveToWallet(id1, 'connections', connectionA, `${id2}.json`);
    await this.saveToWallet(id2, 'connections', connectionB, `${id1}.json`);

    console.log(`✅ ${a.name} ↔️  ${b.name}\n`);
  }

  // ======================================================
  // DISCONNECT
  // ======================================================
  
  async disconnectAgents(id1, id2) {
    const a = this.getAgent(id1);
    const b = this.getAgent(id2);

    if (!a || !b) return;

    a.connections = a.connections.filter(c => c.agentId !== id2);
    b.connections = b.connections.filter(c => c.agentId !== id1);

    // Remove from wallets
    try {
      const walletPathA = await this.getWalletPath(id1);
      const walletPathB = await this.getWalletPath(id2);
      
      await fs.unlink(path.join(walletPathA, 'connections', `${id2}.json`));
      await fs.unlink(path.join(walletPathB, 'connections', `${id1}.json`));
    } catch {}

    console.log(`✅ Disconnected\n`);
  }

  // ======================================================
  // ISSUE CREDENTIAL WITH SCHEMA VALIDATION
  // ======================================================
  
  async issueCredential(issuerId, subjectId, credentialData) {
    const issuer = this.getAgent(issuerId);
    const subject = this.getAgent(subjectId);

    if (!issuer || !subject) {
      throw new Error('Issuer or subject not found');
    }

    // Validate credential type
    const schema = CREDENTIAL_SCHEMAS[credentialData.type];
    if (!schema) {
      throw new Error(`Unknown credential type: ${credentialData.type}`);
    }

    // Validate required fields
    for (const field of schema.required) {
      if (!credentialData.claims[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    console.log(`\n📄 ${issuer.name} → ${subject.name}`);

    const credential = await issuer.agent.createVerifiableCredential({
      credential: {
        '@context': ['https://www.w3.org/2018/credentials/v1'],
        type: ['VerifiableCredential', credentialData.type],
        issuer: { id: issuer.did },
        issuanceDate: new Date().toISOString(),
        credentialSubject: {
          id: subject.did,
          ...credentialData.claims,
        },
      },
      proofFormat: 'jwt',
    });

    const credentialRecord = {
      id: crypto.randomBytes(16).toString('hex'),
      issuer: issuer.name,
      issuerDid: issuer.did,
      type: credentialData.type,
      issuedAt: Date.now(),
      credential,
      status: 'active'
    };

    subject.credentials.push(credentialRecord);

    // Save credential to wallet
    await this.saveToWallet(
      subject.id,
      'credentials',
      credentialRecord,
      `${credentialRecord.id}.json`
    );

    console.log('✅ Issued and saved to wallet\n');

    return credential;
  }

  // ======================================================
  // VERIFY CREDENTIAL
  // ======================================================
  
  async verifyCredential(verifierId, credential) {
    const verifier = this.getAgent(verifierId);

    if (!verifier) {
      throw new Error('Verifier not found');
    }

    console.log(`🔍 ${verifier.name} verifying...`);

    try {
      const result = await verifier.agent.verifyCredential({
        credential,
      });

      if (result.verified) {
        console.log('✅ VERIFIED\n');
        return true;
      }

      console.log('❌ FAILED\n');
      return false;
    } catch (e) {
      console.log('❌ ERROR:', e.message);
      return false;
    }
  }

  // ======================================================
  // EXPORT AGENT DATA
  // ======================================================
  
  async exportAgentWallet(agentId) {
    const agent = this.getAgent(agentId);
    if (!agent) throw new Error('Agent not found');

    const walletPath = await this.getWalletPath(agentId);
    const exportData = {
      agent: {
        id: agent.id,
        name: agent.name,
        type: agent.type,
        did: agent.did,
        metadata: agent.metadata
      },
      connections: await this.listWalletItems(agentId, 'connections'),
      credentials: await this.listWalletItems(agentId, 'credentials'),
      exportedAt: new Date().toISOString()
    };

    return exportData;
  }

  // ======================================================
  // GET STATISTICS
  // ======================================================
  
  getStatistics() {
    const agents = this.listAgents();
    const totalConnections = agents.reduce((sum, a) => sum + a.connections.length, 0);
    const totalCredentials = agents.reduce((sum, a) => sum + a.credentials.length, 0);

    const typeCount = {};
    agents.forEach(a => {
      typeCount[a.type] = (typeCount[a.type] || 0) + 1;
    });

    return {
      totalAgents: agents.length,
      totalConnections: totalConnections / 2, // Each connection is counted twice
      totalCredentials,
      agentsByType: typeCount
    };
  }
}