import mysql from 'mysql2/promise';
import { homedir } from 'os';
import { readFileSync } from 'fs';
import { join } from 'path';

let pool: mysql.Pool | null = null;

export interface RatifyConfig {
  username: string;
  dbHost?: string;
  dbPort?: number;
  dbUser?: string;
  dbPassword?: string;
  dbName?: string;
}

export function loadConfig(): RatifyConfig | null {
  try {
    const configPath = join(homedir(), '.ratifyrc');
    const configData = readFileSync(configPath, 'utf-8');
    return JSON.parse(configData);
  } catch (error) {
    return null;
  }
}

export function getDbConnection(): mysql.Pool {
  if (!pool) {
    const config = loadConfig();
    
    pool = mysql.createPool({
      host: config?.dbHost || 'localhost',
      port: config?.dbPort || 3306,
      user: config?.dbUser || 'root',
      password: config?.dbPassword || 'password',
      database: config?.dbName || 'ratify',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }
  
  return pool;
}

export async function closeDbConnection(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
