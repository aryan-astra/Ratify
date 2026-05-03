import chalk from 'chalk';
import ora from 'ora';
import { loadConfig, getDbConnection, closeDbConnection } from '../utils/db';

export async function inspectCommand(id: string): Promise<void> {
  console.log(chalk.blue(`🔍 Inspecting Change Request: ${id}\n`));
  
  // Check if configured
  const config = loadConfig();
  if (!config) {
    console.log(chalk.red('❌ Ratify CLI is not configured.'));
    console.log(chalk.yellow('Run: ratify config\n'));
    return;
  }
  
  const spinner = ora('Fetching change request details...').start();
  
  try {
    const db = getDbConnection();
    
    // Get change request
    const [crRows] = await db.query(
      `SELECT cr.*, 
       c.commit_hash, c.commit_message as message, c.files_changed as files_modified,
       u.full_name as user_name, u.username,
       CASE u.level
         WHEN 1 THEN 'Developer'
         WHEN 2 THEN 'Manager'
         WHEN 3 THEN 'Senior Manager'
       END as role
       FROM change_requests cr
       JOIN commits c ON cr.commit_id = c.id
       JOIN users u ON cr.author_id = u.id
       WHERE cr.id = ?`,
      [id]
    );
    const requests = crRows as any[];
    
    if (requests.length === 0) {
      spinner.fail(`Change request '${id}' not found.`);
      return;
    }
    
    const cr = requests[0];
    spinner.succeed('Change request found');
    
    // Status color
    const statusColor = 
      cr.status === 'Approved' ? chalk.green :
      cr.status === 'Rejected' ? chalk.red :
      cr.status === 'Merged' ? chalk.blue :
      chalk.yellow;
    
    // Risk color
    const riskColor = 
      cr.risk_level === 'Critical' ? chalk.red :
      cr.risk_level === 'High' ? chalk.hex('#FFA500') :
      cr.risk_level === 'Medium' ? chalk.yellow :
      chalk.green;
    
    console.log('');
    console.log(chalk.bold.underline(cr.id));
    console.log('');
    console.log(chalk.bold('Message:'), cr.message);
    console.log(chalk.bold('Status:'), statusColor(cr.status));
    console.log(chalk.bold('Risk Level:'), riskColor(cr.risk_level));
    console.log(chalk.bold('Submitted By:'), `${cr.user_name} (${cr.username}) - ${cr.role}`);
    console.log(chalk.bold('Commit Hash:'), chalk.gray(cr.commit_hash));
    console.log(chalk.bold('Files Modified:'), cr.files_modified);
    console.log(chalk.bold('Submitted At:'), new Date(cr.submitted_at).toLocaleString());
    console.log(chalk.bold('Due Date:'), new Date(cr.due_date).toLocaleString());
    
    if (cr.reviewed_at) {
      console.log(chalk.bold('Reviewed At:'), new Date(cr.reviewed_at).toLocaleString());
    }
    
    if (cr.reviewer_notes) {
      console.log('');
      console.log(chalk.bold('Reviewer Notes:'));
      console.log(chalk.gray(cr.reviewer_notes));
    }
    
    // Get review history
    const [reviewRows] = await db.query(
      `SELECT af.* 
       FROM activity_feed af
       WHERE af.change_request_id = ?
       ORDER BY af.created_at DESC`,
      [id]
    );
    const reviews = reviewRows as any[];
    
    if (reviews.length > 0) {
      console.log('');
      console.log(chalk.bold('Activity History:'));
      for (const review of reviews) {
        const timestamp = new Date(review.created_at).toLocaleString();
        console.log(chalk.gray(`  [${timestamp}] ${review.author} - ${review.type}`));
      }
    }
    
    console.log('');
    
  } catch (error: any) {
    spinner.fail(`Error: ${error.message}`);
  } finally {
    await closeDbConnection();
  }
}
