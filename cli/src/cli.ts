#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { configCommand } from './commands/config';
import { submitCommand } from './commands/submit';
import { statusCommand } from './commands/status';
import { syncCommand } from './commands/sync';
import { inspectCommand } from './commands/inspect';

const program = new Command();

program
  .name('ratify')
  .description('CLI tool for Ratify - Code Change Management System')
  .version('1.0.0');

// Commands
program
  .command('config')
  .description('Configure Ratify CLI with your username')
  .action(configCommand);

program
  .command('submit')
  .description('Submit a change request')
  .requiredOption('-m, --message <message>', 'Commit message')
  .requiredOption('-r, --risk <level>', 'Risk level (c/h/m/l for Critical/High/Medium/Low)')
  .option('-d, --due <hours>', 'Due date in hours from now (default: 24)', '24')
  .action(submitCommand);

program
  .command('status')
  .description('Show all your change requests')
  .option('-s, --status <status>', 'Filter by status (pending/approved/rejected/merged)')
  .action(statusCommand);

program
  .command('sync')
  .description('Merge all approved change requests')
  .option('-f, --force', 'Force merge even if conflicts exist')
  .action(syncCommand);

program
  .command('inspect <id>')
  .description('View details of a change request')
  .action(inspectCommand);

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
