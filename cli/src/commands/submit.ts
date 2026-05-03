import chalk from 'chalk';
import ora from 'ora';
import { loadConfig, getDbConnection, closeDbConnection } from '../utils/db';
import { isGitRepo, getModifiedFiles, createCommit } from '../utils/git';

interface SubmitOptions {
  message: string;
  risk: string;
  due?: string;
}

const RISK_MAP: { [key: string]: string } = {
  'c': 'Critical',
  'h': 'High',
  'm': 'Medium',
  'l': 'Low'
};

const SLA_HOURS: { [key: string]: number } = {
  'Critical': 4,
  'High': 12,
  'Medium': 24,
  'Low': 48
};

export async function submitCommand(options: SubmitOptions): Promise<void> {
  console.log(chalk.blue('📤 Submitting Change Request\n'));
  
  // Check if configured
  const config = loadConfig();
  if (!config) {
    console.log(chalk.red('❌ Ratify CLI is not configured.'));
    console.log(chalk.yellow('Run: ratify config\n'));
    return;
  }
  
  // Check if in git repo
  if (!await isGitRepo()) {
    console.log(chalk.red('❌ Not a git repository.'));
    console.log(chalk.yellow('Please run this command in a git repository.\n'));
    return;
  }
  
  // Validate risk level
  const riskLevel = RISK_MAP[options.risk.toLowerCase()];
  if (!riskLevel) {
    console.log(chalk.red('❌ Invalid risk level.'));
    console.log(chalk.yellow('Use: c (Critical), h (High), m (Medium), or l (Low)\n'));
    return;
  }
  
  const spinner = ora('Checking for changes...').start();
  
  try {
    // Check for modified files
    const modifiedFiles = await getModifiedFiles();
    if (modifiedFiles.length === 0) {
      spinner.fail('No changes to submit.');
      console.log(chalk.yellow('Make some changes and try again.\n'));
      return;
    }
    
    spinner.text = `Found ${modifiedFiles.length} modified file(s)`;
    spinner.succeed();
    
    // Create git commit
    spinner.start('Creating git commit...');
    const commitHash = await createCommit(options.message);
    spinner.succeed(`Commit created: ${chalk.gray(commitHash.substring(0, 7))}`);
    
    // Calculate due date (default: 24 hours, can be overridden with --due)
    const submittedAt = new Date();
    const hoursFromNow = options.due ? parseInt(options.due, 10) : 24;
    const dueDate = new Date(submittedAt.getTime() + hoursFromNow * 60 * 60 * 1000);
    
    // Insert into database
    spinner.start('Submitting to Ratify system...');
    const db = getDbConnection();
    
    // Get user ID
    const [userRows] = await db.query(
      'SELECT id FROM users WHERE username = ?',
      [config.username]
    );
    const users = userRows as any[];
    if (users.length === 0) {
      throw new Error('User not found');
    }
    const userId = users[0].id;
    
    // Generate change request ID
    const crId = `cr-${Date.now().toString(36)}`;
    
    // First, insert commit
    const committedAt = new Date();
    const [commitResult] = await db.query(
      `INSERT INTO commits 
       (commit_hash, author_id, commit_message, branch, files_changed, committed_at) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        commitHash,
        userId,
        options.message,
        'main', // or get actual branch
        modifiedFiles.length,
        committedAt
      ]
    );
    
    const commitId = (commitResult as any).insertId;
    
    // Then insert change request
    await db.query(
      `INSERT INTO change_requests 
       (id, commit_id, author_id, risk_level, status, submitted_at, due_date) 
       VALUES (?, ?, ?, ?, 'Pending', ?, ?)`,
      [
        crId,
        commitId,
        userId,
        riskLevel,
        submittedAt,
        dueDate
      ]
    );
    
    // Insert modified files into change_request_files table
    for (const filePath of modifiedFiles) {
      await db.query(
        `INSERT INTO change_request_files (change_request_id, file_path) 
         VALUES (?, ?)`,
        [crId, filePath]
      );
    }
    
    // Insert activity
    const activityId = `act-${Date.now()}`;
    await db.query(
      `INSERT INTO activity_feed (id, type, author, change_request_id, created_at) 
       VALUES (?, 'submitted', ?, ?, NOW())`,
      [activityId, config.username, crId]
    );
    
    spinner.succeed('Change request submitted successfully!');
    
    console.log(chalk.green(`\n✅ Change Request: ${chalk.bold(crId)}`));
    console.log(chalk.gray(`   Risk Level: ${riskLevel}`));
    console.log(chalk.gray(`   Due Date: ${dueDate.toLocaleString()}`));
    console.log(chalk.gray(`   Files Modified: ${modifiedFiles.length}`));
    console.log(chalk.gray(`   Commit: ${commitHash.substring(0, 7)}\n`));
    
  } catch (error: any) {
    spinner.fail(`Error: ${error.message}`);
  } finally {
    await closeDbConnection();
  }
}
