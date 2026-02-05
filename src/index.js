import inquirer from 'inquirer';
import { AgentManager } from './agentManager.js';
import Table from 'cli-table3';
import chalk from 'chalk';
import { CREDENTIAL_SCHEMAS, AGENT_TYPES } from './agentConfig.js';

const agentManager = new AgentManager();

// Display enhanced banner
function displayBanner() {
  console.clear();
  console.log(chalk.cyan.bold('╔═══════════════════════════════════════════════════════════╗'));
  console.log(chalk.cyan.bold('║     SSI DYNAMIC AGENTS - WALLET-BASED ARCHITECTURE       ║'));
  console.log(chalk.cyan.bold('╚═══════════════════════════════════════════════════════════╝'));
  console.log('');
}

// Display statistics
function displayStats() {
  const stats = agentManager.getStatistics();
  
  if (stats.totalAgents === 0) return;

  console.log(chalk.gray('┌─────────────────────────────────────────────────────┐'));
  console.log(chalk.gray('│ ') + chalk.white.bold('System Statistics') + chalk.gray('                                   │'));
  console.log(chalk.gray('├─────────────────────────────────────────────────────┤'));
  console.log(chalk.gray('│ ') + chalk.cyan('Agents:        ') + chalk.white(stats.totalAgents.toString().padEnd(35)) + chalk.gray('│'));
  console.log(chalk.gray('│ ') + chalk.cyan('Connections:   ') + chalk.white(stats.totalConnections.toString().padEnd(35)) + chalk.gray('│'));
  console.log(chalk.gray('│ ') + chalk.cyan('Credentials:   ') + chalk.white(stats.totalCredentials.toString().padEnd(35)) + chalk.gray('│'));
  console.log(chalk.gray('└─────────────────────────────────────────────────────┘'));
  console.log('');
}

// Main menu with better organization
async function mainMenu() {
  const choices = [
    new inquirer.Separator(chalk.cyan('═══ AGENT MANAGEMENT ═══')),
    { name: '➕  Create New Agent', value: 'create' },
    { name: '📋  List All Agents', value: 'list' },
    { name: '👁️   View Agent Details', value: 'view' },
    { name: '📊  View Statistics', value: 'stats' },
    { name: '🗑️   Delete Agent', value: 'delete' },
    
    new inquirer.Separator(chalk.cyan('═══ CONNECTIONS ═══')),
    { name: '🔗  Connect Two Agents', value: 'connect' },
    { name: '✂️   Disconnect Agents', value: 'disconnect' },
    
    new inquirer.Separator(chalk.cyan('═══ CREDENTIALS ═══')),
    { name: '📄  Issue Credential', value: 'issue' },
    { name: '🔍  Verify Credential', value: 'verify' },
    { name: '📤  Export Agent Wallet', value: 'export' },
    
    new inquirer.Separator(chalk.cyan('═══ SYSTEM ═══')),
    { name: '🚀  Quick Demo', value: 'demo' },
    { name: '🧹  Clean All Data', value: 'clean' },
    { name: '🚪  Exit', value: 'exit' }
  ];

  const answer = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: chalk.bold('What would you like to do?'),
      choices: choices,
      pageSize: 20
    }
  ]);

  return answer.action;
}

// Create new agent with enhanced UX
async function createAgent() {
  console.log(chalk.yellow.bold('\n➕ Create New Agent\n'));

  // Show available agent types
  const typeChoices = Object.entries(AGENT_TYPES).map(([key, config]) => ({
    name: `${config.icon}  ${config.label.padEnd(20)} - ${config.description}`,
    value: key,
    short: config.label
  }));

  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: 'Enter agent name:',
      validate: (input) => {
        if (!input.trim()) return 'Name cannot be empty';
        if (input.length < 3) return 'Name must be at least 3 characters';
        if (input.length > 50) return 'Name must be less than 50 characters';
        return true;
      },
      filter: (input) => input.trim()
    },
    {
      type: 'list',
      name: 'type',
      message: 'Select agent type:',
      choices: typeChoices,
      pageSize: 10
    },
    {
      type: 'input',
      name: 'description',
      message: 'Enter description (optional):',
      default: ''
    }
  ]);

  const metadata = {
    description: answers.description
  };

  try {
    await agentManager.createAgent(answers.name, answers.type, metadata);
    console.log(chalk.green('✅ Agent created successfully!'));
  } catch (error) {
    console.log(chalk.red(`❌ Error: ${error.message}`));
  }
}

// Enhanced agent listing with colors
function listAgents() {
  const agents = agentManager.listAgents();

  if (agents.length === 0) {
    console.log(chalk.yellow('\n⚠️  No agents found. Create one first!\n'));
    return;
  }

  console.log(chalk.cyan.bold('\n📋 All Agents\n'));

  const table = new Table({
    head: [
      chalk.white.bold('Name'),
      chalk.white.bold('Type'),
      chalk.white.bold('DID'),
      chalk.white.bold('Connections'),
      chalk.white.bold('Credentials')
    ],
    colWidths: [25, 20, 45, 13, 13],
    style: {
      head: [],
      border: ['gray']
    }
  });

  for (const agent of agents) {
    const agentType = AGENT_TYPES[agent.type];
    const typeDisplay = agentType ? `${agentType.icon} ${agentType.label}` : agent.type;
    
    table.push([
      chalk.cyan(agent.name),
      typeDisplay,
      chalk.gray(agent.did.substring(0, 40) + '...'),
      chalk.green(agent.connections.length.toString()),
      chalk.blue(agent.credentials.length.toString())
    ]);
  }

  console.log(table.toString());
  console.log('');
}

// Enhanced connection flow
async function connectAgents() {
  const agents = agentManager.listAgents();

  if (agents.length < 2) {
    console.log(chalk.yellow('\n⚠️  Need at least 2 agents to create a connection\n'));
    return;
  }

  const agentChoices = agents.map(a => {
    const agentType = AGENT_TYPES[a.type];
    const icon = agentType ? agentType.icon : '📦';
    return {
      name: `${icon}  ${a.name.padEnd(25)} (${a.type})`,
      value: a.id,
      short: a.name
    };
  });

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'agent1',
      message: 'Select first agent:',
      choices: agentChoices,
      pageSize: 10
    },
    {
      type: 'list',
      name: 'agent2',
      message: 'Select second agent:',
      choices: (answers) => agentChoices.filter(c => c.value !== answers.agent1),
      pageSize: 10
    }
  ]);

  try {
    await agentManager.connectAgents(answers.agent1, answers.agent2);
  } catch (error) {
    console.log(chalk.red(`❌ Error: ${error.message}`));
  }
}

// Disconnect with confirmation
async function disconnectAgents() {
  const agents = agentManager.listAgents();

  if (agents.length < 2) {
    console.log(chalk.yellow('\n⚠️  Need at least 2 agents\n'));
    return;
  }

  const agentChoices = agents.map(a => ({
    name: `${a.name} (${a.type})`,
    value: a.id
  }));

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'agent1',
      message: 'Select first agent:',
      choices: agentChoices
    },
    {
      type: 'list',
      name: 'agent2',
      message: 'Select second agent:',
      choices: agentChoices
    },
    {
      type: 'confirm',
      name: 'confirm',
      message: 'Are you sure you want to disconnect these agents?',
      default: false
    }
  ]);

  if (answers.confirm) {
    await agentManager.disconnectAgents(answers.agent1, answers.agent2);
  } else {
    console.log(chalk.gray('Cancelled\n'));
  }
}

// Enhanced credential issuance with schema-driven prompts
async function issueCredential() {
  const agents = agentManager.listAgents();

  if (agents.length < 2) {
    console.log(chalk.yellow('\n⚠️  Need at least 2 agents to issue credentials\n'));
    return;
  }

  console.log(chalk.yellow.bold('\n📄 Issue Credential\n'));

  const agentChoices = agents.map(a => {
    const agentType = AGENT_TYPES[a.type];
    const icon = agentType ? agentType.icon : '📦';
    return {
      name: `${icon}  ${a.name.padEnd(25)} (${a.type})`,
      value: a.id,
      short: a.name
    };
  });

  // Select issuer
  const issuerAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'issuer',
      message: 'Select issuer (who issues the credential):',
      choices: agentChoices,
      pageSize: 10
    }
  ]);

  const issuer = agentManager.getAgent(issuerAnswer.issuer);
  const issuerConfig = AGENT_TYPES[issuer.type];
  
  // Show what credentials this agent can issue
  let availableSchemas = Object.keys(CREDENTIAL_SCHEMAS);
  
  if (issuerConfig && issuerConfig.canIssue.length > 0) {
    console.log(chalk.cyan(`\n${issuerConfig.icon} ${issuer.name} can issue: ${issuerConfig.canIssue.join(', ')}\n`));
    availableSchemas = issuerConfig.canIssue;
  }

  const credTypeChoices = availableSchemas.map(type => {
    const schema = CREDENTIAL_SCHEMAS[type];
    return {
      name: `${type.padEnd(25)} - ${schema.required.join(', ')}`,
      value: type,
      short: type
    };
  });

  const credTypeAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'credentialType',
      message: 'Select credential type:',
      choices: credTypeChoices,
      pageSize: 10
    }
  ]);

  const schema = CREDENTIAL_SCHEMAS[credTypeAnswer.credentialType];
  
  // Select subject
  const subjectAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'subject',
      message: 'Select subject (who receives the credential):',
      choices: agentChoices.filter(c => c.value !== issuerAnswer.issuer),
      pageSize: 10
    }
  ]);

  // Dynamic form based on schema
  console.log(chalk.cyan(`\n📝 Enter credential details for ${credTypeAnswer.credentialType}:\n`));
  
  const claimPrompts = [];
  
  for (const [field, config] of Object.entries(schema.properties)) {
    const isRequired = schema.required.includes(field);
    
    claimPrompts.push({
      type: 'input',
      name: field,
      message: `${isRequired ? '* ' : '  '}${config.description}:`,
      default: config.format === 'date' ? new Date().toISOString().split('T')[0] : undefined,
      validate: (input) => {
        if (isRequired && !input.trim()) {
          return `${field} is required`;
        }
        if (config.format === 'date' && input && !/^\d{4}-\d{2}-\d{2}$/.test(input)) {
          return 'Date must be in YYYY-MM-DD format';
        }
        return true;
      }
    });
  }

  const claims = await inquirer.prompt(claimPrompts);

  // Remove empty optional fields
  Object.keys(claims).forEach(key => {
    if (!claims[key]) delete claims[key];
  });

  const credentialData = {
    type: credTypeAnswer.credentialType,
    claims
  };

  try {
    const credential = await agentManager.issueCredential(
      issuerAnswer.issuer,
      subjectAnswer.subject,
      credentialData
    );

    // Ask if they want to verify immediately
    const verifyNow = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'verify',
        message: 'Would you like to verify this credential now?',
        default: true
      }
    ]);

    if (verifyNow.verify) {
      await agentManager.verifyCredential(subjectAnswer.subject, credential);
    }
  } catch (error) {
    console.log(chalk.red(`❌ Error: ${error.message}`));
  }
}

// Enhanced credential verification
async function verifyCredential() {
  const agents = agentManager.listAgents();
  const agentsWithCredentials = agents.filter(a => a.credentials.length > 0);

  if (agentsWithCredentials.length === 0) {
    console.log(chalk.yellow('\n⚠️  No credentials found. Issue one first!\n'));
    return;
  }

  console.log(chalk.yellow.bold('\n🔍 Verify Credential\n'));

  const agentChoices = agentsWithCredentials.map(a => ({
    name: `${a.name.padEnd(25)} (${a.credentials.length} credential${a.credentials.length !== 1 ? 's' : ''})`,
    value: a.id,
    short: a.name
  }));

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'agent',
      message: 'Select agent with credentials:',
      choices: agentChoices
    }
  ]);

  const agent = agentManager.getAgent(answers.agent);
  
  const credentialChoices = agent.credentials.map((cred, index) => {
    const date = new Date(cred.issuedAt).toLocaleDateString();
    return {
      name: `${cred.type.padEnd(25)} - issued by ${cred.issuer} on ${date}`,
      value: index,
      short: cred.type
    };
  });

  const credAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'credentialIndex',
      message: 'Select credential to verify:',
      choices: credentialChoices
    }
  ]);

  const credential = agent.credentials[credAnswer.credentialIndex].credential;

  const verifierChoices = agents.map(a => ({
    name: `${a.name} (${a.type})`,
    value: a.id
  }));

  const verifierAnswer = await inquirer.prompt([
    {
      type: 'list',
      name: 'verifier',
      message: 'Who should verify this credential?',
      choices: verifierChoices,
      default: answers.agent
    }
  ]);

  await agentManager.verifyCredential(verifierAnswer.verifier, credential);
}

// Enhanced agent details view
async function viewAgentDetails() {
  const agents = agentManager.listAgents();

  if (agents.length === 0) {
    console.log(chalk.yellow('\n⚠️  No agents found\n'));
    return;
  }

  const agentChoices = agents.map(a => {
    const agentType = AGENT_TYPES[a.type];
    const icon = agentType ? agentType.icon : '📦';
    return {
      name: `${icon}  ${a.name} (${a.type})`,
      value: a.id
    };
  });

  const answer = await inquirer.prompt([
    {
      type: 'list',
      name: 'agent',
      message: 'Select agent to view:',
      choices: agentChoices,
      pageSize: 10
    }
  ]);

  const agent = agentManager.getAgent(answer.agent);
  const agentType = AGENT_TYPES[agent.type];

  console.log(chalk.cyan.bold('\n╔═══════════════════════════════════════════════════════════╗'));
  console.log(chalk.cyan.bold(`║  ${agentType.icon}  ${agent.name.toUpperCase().padEnd(53)}║`));
  console.log(chalk.cyan.bold('╚═══════════════════════════════════════════════════════════╝\n'));

  console.log(chalk.white.bold('Type:        ') + `${agentType.icon} ${agentType.label}`);
  console.log(chalk.white.bold('Agent ID:    ') + chalk.gray(agent.id));
  console.log(chalk.white.bold('DID:         ') + chalk.gray(agent.did));
  
  if (agent.metadata.description) {
    console.log(chalk.white.bold('Description: ') + agent.metadata.description);
  }
  
  if (agent.metadata.createdAt) {
    console.log(chalk.white.bold('Created:     ') + new Date(agent.metadata.createdAt).toLocaleString());
  }
  console.log('');

  if (agent.connections.length > 0) {
    console.log(chalk.yellow.bold('🔗 Connections:'));
    agent.connections.forEach(conn => {
      const connType = AGENT_TYPES[conn.type];
      const icon = connType ? connType.icon : '📦';
      console.log(`  ${icon}  ${conn.name.padEnd(30)} (${conn.type})`);
      console.log(chalk.gray(`      ${conn.did.substring(0, 60)}...`));
    });
    console.log('');
  } else {
    console.log(chalk.gray('No connections\n'));
  }

  if (agent.credentials.length > 0) {
    console.log(chalk.yellow.bold('📄 Credentials:'));
    agent.credentials.forEach((cred, index) => {
      console.log(`  ${index + 1}. ${chalk.cyan(cred.type)}`);
      console.log(`     Issued by: ${cred.issuer}`);
      console.log(`     Date: ${new Date(cred.issuedAt).toLocaleString()}`);
      console.log(`     Status: ${chalk.green(cred.status)}`);
    });
    console.log('');
  } else {
    console.log(chalk.gray('No credentials\n'));
  }
}

// Export agent wallet
async function exportAgentWallet() {
  const agents = agentManager.listAgents();

  if (agents.length === 0) {
    console.log(chalk.yellow('\n⚠️  No agents found\n'));
    return;
  }

  const agentChoices = agents.map(a => ({
    name: `${a.name} (${a.type})`,
    value: a.id
  }));

  const answer = await inquirer.prompt([
    {
      type: 'list',
      name: 'agent',
      message: 'Select agent to export:',
      choices: agentChoices
    }
  ]);

  try {
    const exportData = await agentManager.exportAgentWallet(answer.agent);
    const agent = agentManager.getAgent(answer.agent);
    const filename = `./data/exports/${agent.name.toLowerCase().replace(/\s+/g, '-')}-wallet-export.json`;
    
    const fs = await import('fs/promises');
    await fs.mkdir('./data/exports', { recursive: true });
    await fs.writeFile(filename, JSON.stringify(exportData, null, 2));
    
    console.log(chalk.green(`\n✅ Wallet exported to: ${filename}\n`));
  } catch (error) {
    console.log(chalk.red(`❌ Error: ${error.message}`));
  }
}

// Delete agent
async function deleteAgent() {
  const agents = agentManager.listAgents();

  if (agents.length === 0) {
    console.log(chalk.yellow('\n⚠️  No agents to delete\n'));
    return;
  }

  const agentChoices = agents.map(a => ({
    name: `${a.name} (${a.type})`,
    value: a.id
  }));

  const answer = await inquirer.prompt([
    {
      type: 'list',
      name: 'agent',
      message: 'Select agent to delete:',
      choices: agentChoices
    },
    {
      type: 'confirm',
      name: 'confirm',
      message: chalk.red('⚠️  This will permanently delete the agent and its wallet. Continue?'),
      default: false
    }
  ]);

  if (answer.confirm) {
    await agentManager.deleteAgent(answer.agent);
  } else {
    console.log(chalk.gray('Deletion cancelled\n'));
  }
}

// View system statistics
function viewStatistics() {
  const stats = agentManager.getStatistics();

  console.log(chalk.cyan.bold('\n📊 System Statistics\n'));

  const table = new Table({
    head: [chalk.white.bold('Metric'), chalk.white.bold('Value')],
    colWidths: [30, 20],
    style: { border: ['gray'] }
  });

  table.push(
    ['Total Agents', chalk.cyan(stats.totalAgents)],
    ['Total Connections', chalk.green(stats.totalConnections)],
    ['Total Credentials', chalk.blue(stats.totalCredentials)]
  );

  console.log(table.toString());
  console.log('');

  if (Object.keys(stats.agentsByType).length > 0) {
    console.log(chalk.yellow.bold('Agents by Type:\n'));
    
    const typeTable = new Table({
      head: [chalk.white.bold('Type'), chalk.white.bold('Count')],
      colWidths: [30, 20],
      style: { border: ['gray'] }
    });

    for (const [type, count] of Object.entries(stats.agentsByType)) {
      const agentType = AGENT_TYPES[type];
      const label = agentType ? `${agentType.icon} ${agentType.label}` : type;
      typeTable.push([label, chalk.cyan(count)]);
    }

    console.log(typeTable.toString());
    console.log('');
  }
}

// Quick demo with better narrative
async function quickDemo() {
  console.log(chalk.cyan.bold('\n🚀 Running Quick Demo\n'));
  console.log(chalk.white('Creating a complete SSI healthcare scenario...\n'));

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Create agents
  console.log(chalk.yellow('Step 1: Creating healthcare ecosystem agents...'));
  const hospital = await agentManager.createAgent('City General Hospital', 'hospital', {
    description: 'Primary healthcare provider'
  });
  
  const patient = await agentManager.createAgent('Alice Johnson', 'patient', {
    description: 'Patient receiving care'
  });
  
  const insurer = await agentManager.createAgent('HealthGuard Insurance', 'insurer', {
    description: 'Health insurance provider'
  });

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Connect agents
  console.log(chalk.yellow('\nStep 2: Establishing trust relationships...'));
  await agentManager.connectAgents(hospital.id, patient.id);
  await agentManager.connectAgents(patient.id, insurer.id);
  await agentManager.connectAgents(hospital.id, insurer.id);

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Issue vaccination credential
  console.log(chalk.yellow('\nStep 3: Hospital issues vaccination record...'));
  const vaccinationCred = await agentManager.issueCredential(
    hospital.id,
    patient.id,
    {
      type: 'VaccinationRecord',
      claims: {
        vaccine: 'COVID-19 mRNA Vaccine',
        date: '2024-01-15',
        dose: 'Booster',
        batchNumber: 'VAX-2024-001',
        administeredBy: 'Dr. Sarah Smith'
      }
    }
  );

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Verify vaccination
  console.log(chalk.yellow('\nStep 4: Patient verifies vaccination credential...'));
  await agentManager.verifyCredential(patient.id, vaccinationCred);

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Issue insurance credential
  console.log(chalk.yellow('\nStep 5: Insurance company issues policy credential...'));
  const insuranceCred = await agentManager.issueCredential(
    insurer.id,
    patient.id,
    {
      type: 'HealthInsurance',
      claims: {
        policyNumber: 'HG-2024-123456',
        coverage: '$1,000,000',
        validUntil: '2025-12-31',
        planType: 'Premium Plus',
        deductible: '$500'
      }
    }
  );

  await new Promise(resolve => setTimeout(resolve, 1000));

  // Verify insurance
  console.log(chalk.yellow('\nStep 6: Verifying insurance credential...'));
  await agentManager.verifyCredential(insurer.id, insuranceCred);

  console.log(chalk.green.bold('\n✅ Demo completed successfully!\n'));
  console.log(chalk.white('The ecosystem now has:'));
  console.log(chalk.cyan(`  • 3 agents with unique wallets`));
  console.log(chalk.cyan(`  • 3 trust connections`));
  console.log(chalk.cyan(`  • 2 verifiable credentials`));
  console.log('');
}

// Clean all data
async function cleanData() {
  const confirm = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'confirm',
      message: chalk.red('⚠️  This will delete ALL agents, wallets, and data. Are you absolutely sure?'),
      default: false
    }
  ]);

  if (confirm.confirm) {
    const doubleConfirm = await inquirer.prompt([
      {
        type: 'input',
        name: 'confirmation',
        message: 'Type "DELETE ALL" to confirm:',
        validate: (input) => input === 'DELETE ALL' ? true : 'Please type "DELETE ALL" to confirm'
      }
    ]);

    if (doubleConfirm.confirmation === 'DELETE ALL') {
      const agents = agentManager.listAgents();
      for (const agent of agents) {
        await agentManager.deleteAgent(agent.id);
      }
      console.log(chalk.green('✅ All data cleaned\n'));
    }
  } else {
    console.log(chalk.gray('Cancelled\n'));
  }
}

// Main application loop
async function main() {
  displayBanner();
  
  // Load existing agents
  const count = await agentManager.loadAgents();
  if (count > 0) {
    console.log(chalk.green(`✅ Loaded ${count} existing agent${count !== 1 ? 's' : ''} from wallets\n`));
  } else {
    console.log(chalk.gray('No existing agents found. Start by creating your first agent!\n'));
  }

  displayStats();

  let running = true;

  while (running) {
    const action = await mainMenu();

    try {
      switch (action) {
        case 'create':
          await createAgent();
          break;
        case 'list':
          listAgents();
          break;
        case 'connect':
          await connectAgents();
          break;
        case 'disconnect':
          await disconnectAgents();
          break;
        case 'issue':
          await issueCredential();
          break;
        case 'verify':
          await verifyCredential();
          break;
        case 'view':
          await viewAgentDetails();
          break;
        case 'export':
          await exportAgentWallet();
          break;
        case 'stats':
          viewStatistics();
          break;
        case 'delete':
          await deleteAgent();
          break;
        case 'demo':
          await quickDemo();
          break;
        case 'clean':
          await cleanData();
          break;
        case 'exit':
          console.log(chalk.cyan.bold('\n👋 Thank you for using SSI Dynamic Agents!\n'));
          running = false;
          break;
      }
    } catch (error) {
      console.error(chalk.red('\n❌ An error occurred:'), error.message);
      console.log('');
    }

    if (running && action !== 'exit') {
      await inquirer.prompt([
        {
          type: 'input',
          name: 'continue',
          message: chalk.gray('\nPress Enter to continue...')
        }
      ]);
      displayBanner();
      displayStats();
    }
  }
}

// Error handling
main().catch(error => {
  console.error(chalk.red('\n❌ Fatal Error:'), error);
  console.error(error.stack);
  process.exit(1);
});