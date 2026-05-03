/**
 * Database Setup Script
 * Runs schema and seed SQL files to initialize the database
 */

const mysql = require('mysql2/promise');
const fs = require('fs').promises;
const path = require('path');

const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'password',
  multipleStatements: true,
};

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🔗 Connecting to MySQL...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✓ Connected to MySQL');

    // Read and execute schema
    console.log('\n📊 Creating database schema (3-tier hierarchy)...');
    const schemaSQL = await fs.readFile(
      path.join(__dirname, 'database', 'schema-hierarchical.sql'),
      'utf8'
    );
    await connection.query(schemaSQL);
    console.log('✓ Schema created successfully');

    // Read and execute seed data
    console.log('\n🌱 Seeding database with Indian data...');
    const seedSQL = await fs.readFile(
      path.join(__dirname, 'database', 'seed-hierarchical.sql'),
      'utf8'
    );
    await connection.query(seedSQL);
    console.log('✓ Database seeded successfully');

    console.log('\n✅ Database setup complete!');
    console.log('\n📊 System Overview:');
    console.log('  • 3 Senior Managers');
    console.log('  • 15 Managers');
    console.log('  • 100 Developers');
    console.log('  • 50+ Commits with Indian context');
    console.log('  • 35+ Change Requests with various scenarios');
    console.log('\nSenior Managers (Pre-created):');
    console.log('  • rajesh.kumar, priya.sharma, anil.verma');
    console.log('\nSample Managers:');
    console.log('  • amit.patel, sneha.reddy, vikram.singh, kavya.krishnan, rohan.chopra');
    console.log('\nSample Developers:');
    console.log('  • aditya.sharma, ritika.malhotra, isha.pandey, akash.thakur, karthik.nambiar');
    console.log('\nYou can:');
    console.log('  1. Login as senior manager to see hierarchy');
    console.log('  2. Login as manager to approve requests');
    console.log('  3. Login as developer to view own requests');
    console.log('  4. Signup as new manager or developer');
    console.log('\nRun: npm run dev');
  } catch (error) {
    console.error('\n❌ Database setup failed:', error.message);
    console.error('\nPlease ensure:');
    console.error('  1. MySQL server is running');
    console.error('  2. Credentials are correct (root/password)');
    console.error('  3. MySQL is accessible on localhost:3306');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupDatabase();
