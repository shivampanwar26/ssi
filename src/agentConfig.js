import { createAgent } from '@veramo/core';
import { DIDManager } from '@veramo/did-manager';
import { KeyManager } from '@veramo/key-manager';
import { KeyManagementSystem, SecretBox } from '@veramo/kms-local';
import { CredentialPlugin } from '@veramo/credential-w3c';
import { DIDResolverPlugin } from '@veramo/did-resolver';
import { Resolver } from 'did-resolver';
import { getResolver as ethrDidResolver } from 'ethr-did-resolver';
import { getResolver as webDidResolver } from 'web-did-resolver';
import { getResolver as keyDidResolver } from 'key-did-resolver';
import { KeyDIDProvider } from '@veramo/did-provider-key';
import { DIDStore, KeyStore, PrivateKeyStore, Entities, DataStore, DataStoreORM } from '@veramo/data-store';
import { DataSource } from 'typeorm';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

// Generate or load master encryption key
async function getMasterKey() {
  const keyPath = './data/.master.key';
  
  try {
    const key = await fs.readFile(keyPath, 'utf-8');
    return key.trim();
  } catch {
    // Generate new master key
    const newKey = crypto.randomBytes(32).toString('hex');
    await fs.mkdir('./data', { recursive: true });
    await fs.writeFile(keyPath, newKey, { mode: 0o600 });
    return newKey;
  }
}

// Create wallet directory structure
async function ensureWalletStructure(agentId) {
  const walletPath = `./data/wallets/${agentId}`;
  await fs.mkdir(`${walletPath}/credentials`, { recursive: true });
  await fs.mkdir(`${walletPath}/connections`, { recursive: true });
  await fs.mkdir(`${walletPath}/keys`, { recursive: true });
  return walletPath;
}

// Create database connection for an agent
export async function createAgentDatabase(agentId) {
  const walletPath = await ensureWalletStructure(agentId);
  
  const dbConnection = new DataSource({
    type: 'sqlite',
    database: `${walletPath}/agent.db`,
    synchronize: true,
    logging: false,
    entities: Entities,
  });

  await dbConnection.initialize();
  return dbConnection;
}

// Create a Veramo agent with enhanced security
export async function createVeramoAgent(agentId, dbConnection) {
  const masterKey = await getMasterKey();
  
  const agent = createAgent({
    plugins: [
      new KeyManager({
        store: new KeyStore(dbConnection),
        kms: {
          local: new KeyManagementSystem(
            new PrivateKeyStore(dbConnection, new SecretBox(masterKey))
          ),
        },
      }),
      new DIDManager({
        store: new DIDStore(dbConnection),
        defaultProvider: 'did:key',
        providers: {
          'did:key': new KeyDIDProvider({
            defaultKms: 'local',
          }),
        },
      }),
      new DIDResolverPlugin({
        resolver: new Resolver({
          ...keyDidResolver(),
          ...ethrDidResolver({ infuraProjectId: 'mock' }),
          ...webDidResolver(),
        }),
      }),
      new CredentialPlugin(),
      new DataStore(dbConnection),
      new DataStoreORM(dbConnection),
    ],
  });

  return agent;
}

// Credential schema definitions
export const CREDENTIAL_SCHEMAS = {
  VaccinationRecord: {
    type: 'VaccinationRecord',
    required: ['vaccine', 'date', 'dose'],
    properties: {
      vaccine: { type: 'string', description: 'Vaccine name' },
      date: { type: 'string', format: 'date', description: 'Vaccination date' },
      dose: { type: 'string', description: 'Dose number/type' },
      batchNumber: { type: 'string', description: 'Vaccine batch number' },
      administeredBy: { type: 'string', description: 'Healthcare provider' }
    }
  },
  MedicalRecord: {
    type: 'MedicalRecord',
    required: ['recordType', 'date'],
    properties: {
      recordType: { type: 'string', description: 'Type of medical record' },
      date: { type: 'string', format: 'date', description: 'Record date' },
      diagnosis: { type: 'string', description: 'Diagnosis' },
      treatment: { type: 'string', description: 'Treatment provided' },
      doctorName: { type: 'string', description: 'Attending physician' }
    }
  },
  HealthInsurance: {
    type: 'HealthInsurance',
    required: ['policyNumber', 'coverage', 'validUntil'],
    properties: {
      policyNumber: { type: 'string', description: 'Insurance policy number' },
      coverage: { type: 'string', description: 'Coverage amount' },
      validUntil: { type: 'string', format: 'date', description: 'Policy expiration date' },
      planType: { type: 'string', description: 'Type of insurance plan' },
      deductible: { type: 'string', description: 'Policy deductible' }
    }
  }
};

// Agent type configurations
export const AGENT_TYPES = {
  hospital: {
    label: 'Hospital',
    color: 'cyan',
    icon: '🏥',
    canIssue: ['VaccinationRecord', 'MedicalRecord'],
    description: 'Healthcare provider that can issue medical records'
  },
  patient: {
    label: 'Patient',
    color: 'green',
    icon: '👤',
    canIssue: [],
    description: 'Individual receiving healthcare services'
  },
  insurer: {
    label: 'Insurance Company',
    color: 'blue',
    icon: '🏢',
    canIssue: ['HealthInsurance'],
    description: 'Insurance provider that issues health insurance credentials'
  }
};