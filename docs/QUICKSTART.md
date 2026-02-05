# Quick Start Guide - SSI Dynamic Agents

## Get Started in 2 Minutes! 🚀

### Step 1: Install
```bash
cd ssi-dynamic-agents
npm install
```

### Step 2: Run
```bash
npm start
```

### Step 3: Try the Quick Demo
1. When the menu appears, select: `🚀 Quick Demo (3 Agents)`
2. Watch as 3 agents are created and interact!
3. See credentials being issued and verified

### Step 4: Create Your Own Agents
1. Select: `➕ Create New Agent`
2. Enter any name you want
3. Choose a type (or create custom)
4. Your agent is created with a DID!

### Step 5: Build Your Network
- Create as many agents as you want
- Connect them together
- Issue credentials between them
- Verify credentials

## 🎯 Common Scenarios

### Scenario 1: Simple Healthcare
```
1. Create: "City Hospital" (Hospital)
2. Create: "John Doe" (Patient)
3. Connect them
4. Hospital issues "VaccinationRecord" to Patient
5. Patient verifies the credential
```

### Scenario 2: Insurance Claim
```
1. Create: "Hospital", "Patient", "Insurer"
2. Connect all three
3. Hospital issues medical record to Patient
4. Insurer issues policy to Patient
5. Patient presents medical record to Insurer
6. Insurer verifies and approves claim
```

### Scenario 3: Multi-Hospital Network
```
1. Create multiple hospitals
2. Create multiple patients
3. Create shared services (Labs, Pharmacies)
4. Connect based on your network design
5. Issue credentials as needed
```

## 💡 Tips

- **Start with Quick Demo** - See it working first
- **Create 2-3 agents** - Don't overwhelm yourself
- **Connect them** - Build relationships
- **Issue simple credentials** - Use basic JSON
- **Scale up gradually** - Add more as you learn

## 🎨 Example Credential

When issuing a credential, use JSON like this:

```json
{
  "recordType": "Vaccination",
  "vaccine": "COVID-19",
  "date": "2024-01-15",
  "provider": "Dr. Smith"
}
```

Or this:
```json
{
  "policyNumber": "POL-123",
  "coverage": "500000",
  "validUntil": "2025-12-31"
}
```

## 🎉 You're Ready!

The system is designed to be intuitive. Just follow the menu prompts and experiment!

**Remember:** You can create unlimited agents, so don't be afraid to experiment!
