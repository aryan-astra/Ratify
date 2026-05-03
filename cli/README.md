# Ratify CLI

Command-line interface for the Ratify Code Change Management System.

## Installation

### For Development
```bash
cd cli
npm install
npm run build
npm link  # Links the CLI globally for testing
```

### For End Users (Future)
```bash
npm install -g @ratify/cli
```

## Configuration

Before using the CLI, configure it with your Ratify username:

```bash
ratify config
```

This will:
- Verify your Git configuration
- Prompt for your Ratify username
- Verify the username exists in the system
- Save configuration to `~/.ratifyrc`

## Commands

### `ratify config`
Configure the CLI with your username and database connection.

### `ratify submit -m "message" -r <risk>`
Submit a change request with the current git changes.

**Options:**
- `-m, --message <message>` - Commit message (required)
- `-r, --risk <level>` - Risk level: c/h/m/l (Critical/High/Medium/Low) (required)
- `--due <date>` - Optional due date override

**Example:**
```bash
ratify submit -m "Fixed login bug" -r h
```

This will:
1. Check for git changes
2. Create a git commit with your message
3. Submit the change request to Ratify
4. Calculate SLA deadline based on risk level

### `ratify status [options]`
View all your change requests.

**Options:**
- `-s, --status <status>` - Filter by status (pending/approved/rejected/merged)

**Example:**
```bash
ratify status              # All your requests
ratify status -s approved  # Only approved requests
```

### `ratify sync [options]`
Merge all your approved change requests.

**Options:**
- `-f, --force` - Force merge even if conflicts exist

**Example:**
```bash
ratify sync
```

This will:
1. Fetch all approved change requests
2. Merge them into your current branch
3. Update status to "Merged"

### `ratify inspect <id>`
View detailed information about a change request.

**Example:**
```bash
ratify inspect cr-001
```

## Configuration File

The CLI stores configuration in `~/.ratifyrc`:

```json
{
  "username": "aditya.sharma",
  "dbHost": "localhost",
  "dbPort": 3306,
  "dbUser": "root",
  "dbPassword": "root",
  "dbName": "ratify"
}
```

## Development

### Build
```bash
npm run build
```

### Watch Mode
```bash
npm run dev
```

### Testing
Use the `test-project/` directory in the parent folder to test CLI commands with a local git repository.

## Technical Details

- **Language:** TypeScript
- **Database:** MySQL (via mysql2)
- **Git:** simple-git library
- **CLI Framework:** Commander.js
- **Styling:** chalk, ora for spinners
- **Prompts:** inquirer

## SLA Deadlines

Risk levels and their SLA deadlines:
- **Critical:** 4 hours
- **High:** 12 hours
- **Medium:** 24 hours
- **Low:** 48 hours
