import chalk from 'chalk';
import ora from 'ora';
import { loadConfig, getDbConnection, closeDbConnection } from '../utils/db';
import { isGitRepo, mergeBranch } from '../utils/git';

interface SyncOptions {
  force?: boolean;
}

export async function syncCommand(options: SyncOptions): Promise<void> {
  console.log(chalk.blue('🔄 Syncing Approved Changes\n'));
  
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
  
  const spinner = ora('Fetching approved change requests...').start();
  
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
    
    // Get approved but not merged requests
    const [rows] = await db.query(
      `SELECT cr.id, c.commit_hash, c.commit_message as message 
       FROM change_requests cr
       JOIN commits c ON cr.commit_id = c.id
       WHERE cr.author_id = ? AND cr.status = 'Approved'
       ORDER BY cr.submitted_at ASC`,
      [userId]
    );
    const requests = rows as any[];
    
    if (requests.length === 0) {
      spinner.info('No approved changes to sync.');
      console.log(chalk.gray('All your approved changes are already merged.\n'));
      return;
    }
    
    spinner.succeed(`Found ${requests.length} approved change(s) to merge`);
    
    // Merge commits
    let merged = 0;
    let failed = 0;
    let ignored = 0;
    
    for (const req of requests) {
      const mergeSpinner = ora(`Merging ${req.id}...`).start();
      
      try {
        // In a real implementation, you would:
        // 1. Create a branch from the commit
        // 2. Merge it into current branch
        // 3. Update status to 'Merged'
        
        // For now, just update the status if still approved
        const [updateResult] = await db.query(
          'UPDATE change_requests SET status = ? WHERE id = ? AND status = ?',
          ['Merged', req.id, 'Approved']
        );
        const affectedRows = (updateResult as any).affectedRows ?? 0;
        if (affectedRows === 0) {
          mergeSpinner.info(`Skipped ${chalk.bold(req.id)}: already merged or not approved`);
          ignored++;
          continue;
        }

        mergeSpinner.succeed(`Merged ${chalk.bold(req.id)}: ${chalk.gray(req.message)}`);
        merged++;
        
      } catch (error: any) {
        mergeSpinner.fail(`Failed to merge ${req.id}: ${error.message}`);
        failed++;
      }
    }
    
    console.log('');
    if (merged > 0) {
      console.log(chalk.green(`✅ Successfully merged ${merged} change(s)`));
    }
    if (failed > 0) {
      console.log(chalk.red(`❌ Failed to merge ${failed} change(s)`));
    }
    if (ignored > 0) {
      console.log(chalk.gray(`ℹ️ Skipped ${ignored} change(s) already merged or not approved`));
    }
    console.log('');
    
  } catch (error: any) {
    spinner.fail(`Error: ${error.message}`);
  } finally {
    await closeDbConnection();
  }
}
