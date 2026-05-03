import { writeFileSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import inquirer from 'inquirer';
import chalk from 'chalk';
import { loadConfig, getDbConnection, closeDbConnection, RatifyConfig } from '../utils/db';
import { getGitUsername, getGitEmail, isGitRepo, initRepo, stageAllFiles } from '../utils/git';

export async function configCommand(): Promise<void> {
  console.log(chalk.blue('🔧 Ratify CLI Configuration\n'));

  // Ensure the current folder is a git repo and stage files for first-time setup
  if (!await isGitRepo()) {
    console.log(chalk.yellow('⚠️  No git repository found. Initializing...'));
    try {
      await initRepo();
      await stageAllFiles();
      console.log(chalk.green('✅ Git repository initialized and files staged.'));
    } catch (error: any) {
      console.log(chalk.red(`❌ Git init failed: ${error.message}`));
      return;
    }
  }
  
  // Check if already configured
  const existingConfig = loadConfig();
  if (existingConfig) {
    console.log(chalk.yellow(`⚠️  Configuration already exists for user: ${existingConfig.username}`));
    const { overwrite } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: 'Do you want to overwrite the existing configuration?',
        default: false
      }
    ]);
    
    if (!overwrite) {
      console.log(chalk.gray('Configuration unchanged.'));
      return;
    }
  }
  
  // Get git username as default
  const gitUsername = getGitUsername();
  const gitEmail = getGitEmail();
  
  if (!gitUsername || !gitEmail) {
    console.log(chalk.red('❌ Git is not configured!'));
    console.log(chalk.yellow('Please configure git first:'));
    console.log(chalk.gray('  git config --global user.name "Your Name"'));
    console.log(chalk.gray('  git config --global user.email "your@email.com"\n'));
    return;
  }
  
  // Prompt for username
  const { username } = await inquirer.prompt([
    {
      type: 'input',
      name: 'username',
      message: 'Enter your Ratify username:',
      default: gitUsername,
      validate: (input: string) => {
        if (!input || input.trim().length === 0) {
          return 'Username cannot be empty';
        }
        return true;
      }
    }
  ]);
  
  // Verify username exists in database
  try {
    const db = getDbConnection();
    const [rows] = await db.query(
      'SELECT id, full_name FROM users WHERE username = ?',
      [username.trim()]
    );
    
    const users = rows as any[];
    if (users.length === 0) {
      console.log(chalk.red(`❌ Username '${username}' not found in Ratify system.`));
      console.log(chalk.yellow('Please contact your manager to create an account.'));
      return;
    }
    
    const user = users[0];
    
    // Optional database configuration
    console.log(chalk.gray('\nDatabase Configuration (press Enter to use defaults):'));
    const dbConfig = await inquirer.prompt([
      {
        type: 'input',
        name: 'dbHost',
        message: 'Database host:',
        default: 'localhost'
      },
      {
        type: 'number',
        name: 'dbPort',
        message: 'Database port:',
        default: 3306
      },
      {
        type: 'input',
        name: 'dbUser',
        message: 'Database user:',
        default: 'root'
      },
      {
        type: 'password',
        name: 'dbPassword',
        message: 'Database password:',
        default: 'password'
      },
      {
        type: 'input',
        name: 'dbName',
        message: 'Database name:',
        default: 'ratify'
      }
    ]);
    
    // Save configuration
    const config: RatifyConfig = {
      username: username.trim(),
      ...dbConfig
    };
    
    const configPath = join(homedir(), '.ratifyrc');
    writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
    
    console.log(chalk.green(`\n✅ Configuration saved successfully!`));
    console.log(chalk.gray(`   User: ${user.full_name} (${username})`));
    console.log(chalk.gray(`   Config: ${configPath}\n`));
    
  } catch (error: any) {
    console.log(chalk.red(`❌ Error: ${error.message}`));
  } finally {
    await closeDbConnection();
  }
}
