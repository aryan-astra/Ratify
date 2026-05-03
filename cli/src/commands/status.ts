import chalk from 'chalk';
import ora from 'ora';
import { loadConfig, getDbConnection, closeDbConnection } from '../utils/db';

interface StatusOptions {
  status?: string;
}

export async function statusCommand(options: StatusOptions): Promise<void> {
  console.log(chalk.blue('📊 Your Change Requests\n'));
  
  // Check if configured
  const config = loadConfig();
  if (!config) {
    console.log(chalk.red('❌ Ratify CLI is not configured.'));
    console.log(chalk.yellow('Run: ratify config\n'));
    return;
  }
  
  const spinner = ora('Fetching change requests...').start();
  
  try {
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
    
    // Build query
    let query = `
      SELECT 
        cr.id,
        c.commit_hash,
        c.commit_message as message,
        cr.risk_level,
        cr.status,
        cr.submitted_at,
        cr.due_date,
        c.files_changed as files_modified
      FROM change_requests cr
      JOIN commits c ON cr.commit_id = c.id
      WHERE cr.author_id = ?
    `;
    const params: any[] = [userId];
    
    if (options.status) {
      query += ' AND status = ?';
      params.push(options.status.charAt(0).toUpperCase() + options.status.slice(1));
    }
    
    query += ' ORDER BY submitted_at DESC';
    
    const [rows] = await db.query(query, params);
    const requests = rows as any[];
    
    spinner.succeed(`Found ${requests.length} change request(s)`);
    
    if (requests.length === 0) {
      console.log(chalk.gray('No change requests found.\n'));
      return;
    }
    
    // Display requests
    console.log('');
    for (const req of requests) {
      const statusColor = 
        req.status === 'Approved' ? chalk.green :
        req.status === 'Rejected' ? chalk.red :
        req.status === 'Merged' ? chalk.blue :
        chalk.yellow;
      
      const riskColor = 
        req.risk_level === 'Critical' ? chalk.red :
        req.risk_level === 'High' ? chalk.hex('#FFA500') :
        req.risk_level === 'Medium' ? chalk.yellow :
        chalk.green;
      
      console.log(chalk.bold(req.id) + ' ' + statusColor(`[${req.status}]`));
      console.log(chalk.gray(`  ${req.message}`));
      console.log(chalk.gray(`  Risk: ${riskColor(req.risk_level)} | Files: ${req.files_modified} | Commit: ${req.commit_hash.substring(0, 7)}`));
      console.log(chalk.gray(`  Submitted: ${new Date(req.submitted_at).toLocaleString()}`));
      console.log(chalk.gray(`  Due: ${new Date(req.due_date).toLocaleString()}`));
      console.log('');
    }
    
  } catch (error: any) {
    spinner.fail(`Error: ${error.message}`);
  } finally {
    await closeDbConnection();
  }
}
