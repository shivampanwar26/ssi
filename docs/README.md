# SSI Dynamic Agents - Create Unlimited Agents

A powerful Self-Sovereign Identity (SSI) system that allows you to create and manage **unlimited agents** dynamically. Built with Veramo framework and an interactive CLI.

## 🌟 Features

### ✨ Core Capabilities
- **Create Unlimited Agents** - No hardcoded limits!
- **Dynamic Agent Types** - Hospital, Patient, Insurer, Pharmacy, Lab, Doctor, or custom types
- **Interactive CLI** - User-friendly command-line interface
- **Flexible Connections** - Connect any agents together
- **Credential Management** - Issue and verify credentials between any agents
- **Persistent Storage** - All agents and data are saved automatically
- **Quick Demo Mode** - See SSI in action with pre-configured scenario

### 🎯 What You Can Do

1. **Create Any Number of Agents**
   - Hospitals
   - Patients
   - Insurance Companies
   - Pharmacies
   - Laboratories
   - Government Agencies
   - Doctors, Nurses, etc.
   - Custom agent types!

2. **Manage Connections**
   - Connect any two agents
   - View all connections
   - Disconnect agents

3. **Issue Credentials**
   - Create custom credential types
   - Add any claims/data you want
   - Issue from any agent to any agent

4. **Verify Credentials**
   - Any agent can verify any credential
   - Cryptographic proof of authenticity
   - Trust without central authority

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Start the application
npm start
```

### First Run

When you run `npm start`, you'll see an interactive menu:

```
═══════════════════════════════════════════════════════════
       SSI DYNAMIC AGENTS - CREATE UNLIMITED AGENTS
═══════════════════════════════════════════════════════════

➕  Create New Agent
📋  List All Agents
🔗  Connect Two Agents
✂️   Disconnect Agents
📄  Issue Credential
🔍  Verify Credential
👁️   View Agent Details
🗑️   Delete Agent
🚀  Quick Demo (3 Agents)
🧹  Clean All Data
🚪  Exit
```

## 📖 Usage Guide

### 1. Create Your First Agent

1. Select `➕ Create New Agent`
2. Enter a name (e.g., "St. Mary's Hospital")
3. Choose a type from the list or create a custom type
4. Agent is created with a unique DID!

### 2. Create More Agents

Repeat the process to create as many agents as you need:
- Multiple hospitals
- Multiple patients
- Multiple insurers
- Any custom agents you can imagine!

### 3. Connect Agents

1. Select `🔗 Connect Two Agents`
2. Choose the first agent
3. Choose the second agent
4. Connection established bidirectionally!

### 4. Issue Credentials

1. Select `📄 Issue Credential`
2. Choose issuer (who creates the credential)
3. Choose subject (who receives it)
4. Enter credential type (e.g., "VaccinationRecord")
5. Enter claims as JSON:
   ```json
   {
     "vaccine": "COVID-19",
     "date": "2024-01-15",
     "dose": "Second"
   }
   ```
6. Credential is issued and can be verified!

### 5. Verify Credentials

1. Select `🔍 Verify Credential`
2. Choose agent who has credentials
3. Select which credential to verify
4. Choose who should verify it
5. See the verification result!

## 🎬 Quick Demo

Want to see it in action immediately?

```bash
npm start
# Then select: 🚀 Quick Demo (3 Agents)
```

This will:
1. Create Hospital, Patient, and Insurer agents
2. Establish connections between them
3. Issue vaccination credential (Hospital → Patient)
4. Issue insurance credential (Insurer → Patient)
5. Verify both credentials

## 📁 Project Structure

```
ssi-dynamic-agents/
├── src/
│   ├── agentConfig.js       # Veramo configuration
│   ├── agentManager.js      # Agent creation & management
│   └── index.js             # Interactive CLI
├── data/
│   ├── agents.json          # Agent metadata (auto-created)
│   └── *.sqlite             # Agent databases (auto-created)
├── package.json
└── README.md
```

## 💡 Example Use Cases

### Healthcare Network

Create a complete healthcare ecosystem:

```
1. Create Agents:
   - City General Hospital
   - County Medical Center
   - Dr. Smith (Doctor)
   - Nurse Johnson
   - John Doe (Patient)
   - MediLab (Laboratory)
   - QuickPharm (Pharmacy)
   - HealthInsure Inc (Insurer)

2. Establish Connections:
   - Hospital ↔️ Patient
   - Doctor ↔️ Patient
   - Lab ↔️ Patient
   - Pharmacy ↔️ Patient
   - Patient ↔️ Insurer
   - Hospital ↔️ Insurer

3. Issue Credentials:
   - Hospital → Patient: Medical Record
   - Lab → Patient: Test Results
   - Doctor → Patient: Prescription
   - Pharmacy → Patient: Medication Dispensed
   - Insurer → Patient: Insurance Policy

4. Verify & Use:
   - Patient presents credentials to Pharmacy
   - Patient submits to Insurer for claims
   - Hospital verifies insurance before treatment
```

### Educational System

```
Agents:
- Universities (multiple)
- Students (unlimited)
- Employers
- Certification Bodies

Credentials:
- Degrees
- Certificates
- Transcripts
- Skill Attestations
```

### Supply Chain

```
Agents:
- Manufacturers
- Distributors
- Retailers
- Quality Inspectors
- Customers

Credentials:
- Product Authenticity
- Quality Certificates
- Shipping Records
- Ownership Transfer
```

## 🛠️ Advanced Features

### Custom Credential Types

You can create any credential type:
- VaccinationRecord
- LabTestResult
- Prescription
- InsurancePolicy
- EmploymentVerification
- EducationDegree
- ProductCertificate
- Anything you can imagine!

### Custom Claims

Add any data to your credentials:
```json
{
  "studentName": "Alice",
  "degree": "Bachelor of Science",
  "major": "Computer Science",
  "graduationYear": "2024",
  "gpa": "3.8",
  "honors": "Cum Laude"
}
```

### Persistent Data

All agents are automatically saved:
- Agents persist between sessions
- Connections are remembered
- Credentials are stored
- No data loss on restart

### Clean Start

Want to start fresh?
```bash
npm run clean
# OR use the "🧹 Clean All Data" menu option
```

## 🔐 Technical Details

### DID Method
- Uses `did:key` for simplicity
- Offline DID generation
- No blockchain required
- Perfect for development and demos

### Credential Format
- W3C Verifiable Credentials standard
- JWT proof format
- Cryptographically signed
- Tamper-evident

### Storage
- SQLite database per agent
- JSON metadata file for quick access
- Secure key storage
- Encrypted private keys

## 📊 Data Files

The application creates these files automatically:

```
data/
├── agents.json              # Metadata for all agents
├── city-hospital.sqlite     # Hospital's database
├── alice-johnson.sqlite     # Patient's database
├── healthinsure-inc.sqlite  # Insurer's database
└── ...                      # More agent databases
```

## 🎓 Learning Path

### Beginner
1. Run quick demo
2. Create 2-3 agents manually
3. Connect them
4. Issue a simple credential

### Intermediate
1. Create 5+ agents
2. Build a complex network
3. Issue multiple credential types
4. Verify credentials between agents

### Advanced
1. Create 10+ agents
2. Build realistic scenarios
3. Create custom credential schemas
4. Implement business logic workflows

## 🆘 Troubleshooting

**Problem: Menu not showing**
```bash
# Make sure inquirer is installed
npm install inquirer
```

**Problem: Can't create agent**
```bash
# Check if data directory exists
mkdir -p data
```

**Problem: Want to start fresh**
```bash
# Clean all data
npm run clean
# OR
rm -rf data/*.sqlite data/agents.json
```

## 🚀 Next Steps

1. **Start simple** - Create 2-3 agents
2. **Experiment** - Try different agent types
3. **Build scenarios** - Create realistic use cases
4. **Scale up** - Add as many agents as you need!

## 📝 Notes

- No limit on number of agents
- Each agent gets its own DID
- Connections are bidirectional
- Credentials are cryptographically signed
- All data is saved automatically
- Works offline (no network required)

## 🎉 Have Fun!

This is your SSI playground. Create as many agents as you want, experiment with different scenarios, and learn how Self-Sovereign Identity works in practice!

---

**Happy Building! 🚀**
