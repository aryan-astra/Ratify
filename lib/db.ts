/**
 * MySQL Database Connection Pool
 * Provides a connection pool for all database operations
 */

import mysql from 'mysql2/promise';

// Database configuration
const dbConfig = {
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '3306'),
  user: process.env.DATABASE_USER || 'root',
  password: process.env.DATABASE_PASSWORD || 'password',
  database: process.env.DATABASE_NAME || 'ratify',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+00:00',
  dateStrings: ['DATE', 'DATETIME', 'TIMESTAMP'] as ('DATE' | 'DATETIME' | 'TIMESTAMP')[],
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test connection on initialization
pool.getConnection()
  .then((connection) => {
    console.log('✓ Database connected successfully');
    connection.release();
  })
  .catch((err) => {
    console.error('✗ Database connection failed:', err.message);
    console.error('  Host:', dbConfig.host);
    console.error('  Port:', dbConfig.port);
    console.error('  User:', dbConfig.user);
    console.error('  Database:', dbConfig.database);
  });

// Helper function to execute queries
export async function query<T = any>(
  sql: string,
  params?: any[]
): Promise<T> {
  try {
    const [results] = await pool.execute(sql, params);
    return results as T;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Helper function to execute queries with named parameters
export async function queryNamed<T = any>(
  sql: string,
  params?: Record<string, any>
): Promise<T> {
  try {
    const [results] = await pool.execute(sql, params as any);
    return results as T;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Helper function to execute transactions
export async function transaction<T>(
  callback: (connection: mysql.PoolConnection) => Promise<T>
): Promise<T> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Export pool for direct access if needed
export default pool;
