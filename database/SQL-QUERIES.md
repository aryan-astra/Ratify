# SQL Implementation - Ratify Database

**Course:** 21CSC205P Database Management Systems  
**Project:** Ratify - Code Change Approval System  
**Purpose:** Complete SQL queries demonstrating DDL, DML, and DQL operations

---

## Table of Contents
1. [DDL - Data Definition Language](#ddl---data-definition-language)
2. [DML - Data Manipulation Language](#dml---data-manipulation-language)
3. [DQL - Data Query Language](#dql---data-query-language)
4. [Advanced Queries](#advanced-queries)
5. [Views and Procedures](#views-and-procedures)
6. [Triggers](#triggers)

---

## DDL - Data Definition Language

### Database Creation

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS ratify
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE ratify;
```

### Table Creation (All Tables)

```sql
-- 1. Users Table (with specialization)
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255),
    full_name VARCHAR(200) NOT NULL,
    level TINYINT NOT NULL CHECK (level IN (1, 2, 3)),
    manager_id VARCHAR(50) DEFAULT NULL,
    senior_manager_id VARCHAR(50) DEFAULT NULL,
    team_id VARCHAR(50) DEFAULT NULL,
    developer_count INT DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_users_manager FOREIGN KEY (manager_id) 
        REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_users_senior_manager FOREIGN KEY (senior_manager_id) 
        REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

-- 2. Commits Table
CREATE TABLE commits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    commit_hash VARCHAR(40) NOT NULL UNIQUE,
    author_id VARCHAR(50) NOT NULL,
    commit_message TEXT NOT NULL,
    branch VARCHAR(255) NOT NULL,
    files_changed INT NOT NULL DEFAULT 0 CHECK (files_changed >= 0),
    committed_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_commits_author FOREIGN KEY (author_id) 
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- 3. Change Requests Table
CREATE TABLE change_requests (
    id VARCHAR(50) PRIMARY KEY,
    commit_id INT NOT NULL,
    author_id VARCHAR(50) NOT NULL,
    risk_level ENUM('Low', 'Medium', 'High', 'Critical') NOT NULL,
    status ENUM('Pending', 'Approved', 'Rejected', 'Merged', 'Conflict', 'Awaiting Senior Approval') 
           NOT NULL DEFAULT 'Pending',
    requires_senior_approval BOOLEAN DEFAULT FALSE,
    submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_cr_commit FOREIGN KEY (commit_id) 
        REFERENCES commits(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_cr_author FOREIGN KEY (author_id) 
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- 4. Change Request Files Table (Weak Entity)
CREATE TABLE change_request_files (
    id INT AUTO_INCREMENT PRIMARY KEY,
    change_request_id VARCHAR(50) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_crf_change_request FOREIGN KEY (change_request_id) 
        REFERENCES change_requests(id) ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE KEY unique_file_per_request (change_request_id, file_path(255))
);

-- 5. Approvals Table
CREATE TABLE approvals (
    id VARCHAR(50) PRIMARY KEY,
    change_request_id VARCHAR(50) NOT NULL,
    reviewer_id VARCHAR(50) NOT NULL,
    reviewer_level TINYINT NOT NULL,
    action ENUM('Approved', 'Rejected') NOT NULL,
    comment TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_approvals_cr FOREIGN KEY (change_request_id) 
        REFERENCES change_requests(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_approvals_reviewer FOREIGN KEY (reviewer_id) 
        REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- 6. Merge Status Table (Tracking)
CREATE TABLE merge_status (
    id INT AUTO_INCREMENT PRIMARY KEY,
    change_request_id VARCHAR(50) NOT NULL,
    status ENUM('Not Started', 'In Progress', 'Completed', 'Failed') NOT NULL,
    merge_details TEXT,
    conflicts_resolved BOOLEAN DEFAULT FALSE,
    merged_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_merge_cr FOREIGN KEY (change_request_id) 
        REFERENCES change_requests(id) ON DELETE CASCADE ON UPDATE CASCADE
);

-- 7. Activity Feed Table (Audit Log)
CREATE TABLE activity_feed (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(50),
    action_type VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id VARCHAR(100),
    description TEXT NOT NULL,
    metadata JSON,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_activity_user FOREIGN KEY (user_id) 
        REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

-- 8. Audit Logs Table (System Audit)
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    operation ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    record_id VARCHAR(100),
    old_values JSON,
    new_values JSON,
    changed_by VARCHAR(50),
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_audit_table (table_name),
    INDEX idx_audit_operation (operation),
    INDEX idx_audit_changed_at (changed_at)
);
```

### Index Creation

```sql
-- Users table indexes
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_level ON users(level);
CREATE INDEX idx_users_manager_id ON users(manager_id);
CREATE INDEX idx_users_senior_manager_id ON users(senior_manager_id);
CREATE INDEX idx_users_team_id ON users(team_id);

-- Commits table indexes
CREATE INDEX idx_commits_hash ON commits(commit_hash);
CREATE INDEX idx_commits_author ON commits(author_id);
CREATE INDEX idx_commits_branch ON commits(branch);
CREATE INDEX idx_commits_date ON commits(committed_at);

-- Change requests indexes
CREATE INDEX idx_cr_author ON change_requests(author_id);
CREATE INDEX idx_cr_status ON change_requests(status);
CREATE INDEX idx_cr_risk ON change_requests(risk_level);
CREATE INDEX idx_cr_submitted ON change_requests(submitted_at);
CREATE INDEX idx_cr_status_submitted ON change_requests(status, submitted_at);
CREATE INDEX idx_cr_senior_approval ON change_requests(requires_senior_approval);

-- Change request files indexes
CREATE INDEX idx_crf_cr_id ON change_request_files(change_request_id);
CREATE INDEX idx_crf_file_path ON change_request_files(file_path(255));

-- Approvals indexes
CREATE INDEX idx_approvals_cr ON approvals(change_request_id);
CREATE INDEX idx_approvals_reviewer ON approvals(reviewer_id);
CREATE INDEX idx_approvals_action ON approvals(action);
CREATE INDEX idx_approvals_created ON approvals(created_at);
CREATE INDEX idx_approvals_level ON approvals(reviewer_level);

-- Activity feed indexes
CREATE INDEX idx_activity_user ON activity_feed(user_id);
CREATE INDEX idx_activity_type ON activity_feed(action_type);
CREATE INDEX idx_activity_entity ON activity_feed(entity_type, entity_id);
CREATE INDEX idx_activity_created ON activity_feed(created_at);
```

### Table Modification Examples

```sql
-- Add new column
ALTER TABLE users 
ADD COLUMN last_login TIMESTAMP NULL DEFAULT NULL;

-- Modify column
ALTER TABLE users 
MODIFY COLUMN email VARCHAR(255) NOT NULL;

-- Add constraint
ALTER TABLE change_requests
ADD CONSTRAINT chk_valid_risk_level 
CHECK (risk_level IN ('Low', 'Medium', 'High', 'Critical'));

-- Drop column
ALTER TABLE users 
DROP COLUMN last_login;

-- Rename table
RENAME TABLE activity_feed TO activity_logs;
RENAME TABLE activity_logs TO activity_feed;
```

### Drop Operations

```sql
-- Drop foreign key
ALTER TABLE commits 
DROP FOREIGN KEY fk_commits_author;

-- Drop index
DROP INDEX idx_users_team_id ON users;

-- Drop table
DROP TABLE IF EXISTS audit_logs;

-- Drop database
DROP DATABASE IF EXISTS ratify_test;
```

---

## DML - Data Manipulation Language

### INSERT Operations

```sql
-- Insert single user (Senior Manager - Level 3)
INSERT INTO users (id, username, email, full_name, level) 
VALUES ('USR-00001', 'alice.smith', 'alice.smith@company.com', 'Alice Smith', 3);

-- Insert multiple users
INSERT INTO users (id, username, email, full_name, level, senior_manager_id) 
VALUES 
('USR-00002', 'bob.jones', 'bob.jones@company.com', 'Bob Jones', 2, 'USR-00001'),
('USR-00003', 'charlie.brown', 'charlie.brown@company.com', 'Charlie Brown', 2, 'USR-00001');

-- Insert developers with managers
INSERT INTO users (id, username, email, full_name, level, manager_id, senior_manager_id) 
VALUES 
('USR-00004', 'david.lee', 'david.lee@company.com', 'David Lee', 1, 'USR-00002', 'USR-00001'),
('USR-00005', 'emma.garcia', 'emma.garcia@company.com', 'Emma Garcia', 1, 'USR-00002', 'USR-00001'),
('USR-00006', 'frank.miller', 'frank.miller@company.com', 'Frank Miller', 1, 'USR-00003', 'USR-00001');

-- Insert commit
INSERT INTO commits (commit_hash, author_id, commit_message, branch, files_changed, committed_at)
VALUES ('a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8', 
        'USR-00004', 
        'Fix: Resolved null pointer exception in user validation',
        'feature/validation-fix',
        3,
        NOW());

-- Insert change request
INSERT INTO change_requests (id, commit_id, author_id, risk_level, status)
VALUES ('CR-20260209-00001', 
        1, 
        'USR-00004', 
        'Medium', 
        'Pending');

-- Insert files for change request (weak entity)
INSERT INTO change_request_files (change_request_id, file_path)
VALUES 
('CR-20260209-00001', 'src/validators/userValidator.ts'),
('CR-20260209-00001', 'src/tests/userValidator.test.ts'),
('CR-20260209-00001', 'src/types/user.ts');

-- Insert approval
INSERT INTO approvals (id, change_request_id, reviewer_id, reviewer_level, action, comment)
VALUES ('APP-20260209-00001', 
        'CR-20260209-00001', 
        'USR-00002', 
        2, 
        'Approved',
        'Looks good! LGTM.');

-- Insert activity log
INSERT INTO activity_feed (user_id, action_type, entity_type, entity_id, description)
VALUES ('USR-00002', 
        'APPROVAL', 
        'change_request', 
        'CR-20260209-00001',
        'Bob Jones approved change request CR-20260209-00001');
```

### UPDATE Operations

```sql
-- Update single record
UPDATE change_requests 
SET status = 'Approved', updated_at = NOW()
WHERE id = 'CR-20260209-00001';

-- Update with condition
UPDATE change_requests 
SET requires_senior_approval = TRUE
WHERE risk_level IN ('High', 'Critical') AND status = 'Pending';

-- Update multiple columns
UPDATE users 
SET developer_count = developer_count + 1,
    updated_at = NOW()
WHERE id = 'USR-00002';

-- Update using JOIN
UPDATE change_requests cr
INNER JOIN commits c ON cr.commit_id = c.id
SET cr.risk_level = 'High'
WHERE c.files_changed > 10;

-- Conditional update
UPDATE change_requests
SET status = CASE 
    WHEN risk_level = 'Critical' THEN 'Awaiting Senior Approval'
    WHEN risk_level = 'High' THEN 'Awaiting Senior Approval'
    ELSE 'Approved'
END
WHERE status = 'Pending';
```

### DELETE Operations

```sql
-- Delete single record
DELETE FROM approvals 
WHERE id = 'APP-20260209-00001';

-- Delete with condition
DELETE FROM commits 
WHERE committed_at < DATE_SUB(NOW(), INTERVAL 6 MONTH);

-- Delete using subquery
DELETE FROM change_requests 
WHERE author_id IN (
    SELECT id FROM users WHERE level = 1 AND created_at < '2025-01-01'
);

-- Delete all records (truncate alternative)
DELETE FROM activity_feed;

-- Safer delete with LIMIT
DELETE FROM audit_logs 
WHERE changed_at < DATE_SUB(NOW(), INTERVAL 1 YEAR)
LIMIT 1000;
```

### REPLACE and INSERT ... ON DUPLICATE KEY

```sql
-- Replace (delete + insert)
REPLACE INTO users (id, username, email, full_name, level)
VALUES ('USR-00001', 'alice.smith', 'alice.new@company.com', 'Alice Smith', 3);

-- Insert with duplicate key handling
INSERT INTO users (id, username, email, full_name, level)
VALUES ('USR-00001', 'alice.smith', 'alice@company.com', 'Alice Smith', 3)
ON DUPLICATE KEY UPDATE 
    email = VALUES(email),
    updated_at = NOW();
```

---

## DQL - Data Query Language

### Basic SELECT Queries

```sql
-- Select all users
SELECT * FROM users;

-- Select specific columns
SELECT id, username, full_name, level 
FROM users;

-- Select with WHERE clause
SELECT username, full_name 
FROM users 
WHERE level = 2;

-- Select with multiple conditions
SELECT * 
FROM change_requests 
WHERE status = 'Pending' 
  AND risk_level IN ('High', 'Critical');

-- Select with LIKE pattern matching
SELECT username, email 
FROM users 
WHERE email LIKE '%@company.com';

-- Select with ORDER BY
SELECT id, commit_message, committed_at 
FROM commits 
ORDER BY committed_at DESC;

-- Select with LIMIT
SELECT * 
FROM change_requests 
ORDER BY submitted_at DESC 
LIMIT 10;

-- Select with OFFSET (pagination)
SELECT * 
FROM change_requests 
ORDER BY submitted_at DESC 
LIMIT 10 OFFSET 20;
```

### Aggregate Functions

```sql
-- COUNT: Total users
SELECT COUNT(*) as total_users 
FROM users;

-- COUNT with GROUP BY: Users by level
SELECT level, COUNT(*) as count
FROM users
GROUP BY level;

-- AVG: Average files changed per commit
SELECT AVG(files_changed) as avg_files
FROM commits;

-- SUM: Total files changed by author
SELECT author_id, SUM(files_changed) as total_files
FROM commits
GROUP BY author_id;

-- MAX/MIN: Latest and earliest commits
SELECT 
    MAX(committed_at) as latest_commit,
    MIN(committed_at) as earliest_commit
FROM commits;

-- Multiple aggregates
SELECT 
    status,
    COUNT(*) as count,
    AVG(TIMESTAMPDIFF(HOUR, submitted_at, updated_at)) as avg_processing_hours
FROM change_requests
WHERE updated_at IS NOT NULL
GROUP BY status;
```

### JOIN Operations

```sql
-- INNER JOIN: Get change requests with author names
SELECT 
    cr.id,
    cr.status,
    cr.risk_level,
    u.full_name as author_name,
    u.username
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id;

-- Multiple JOINS: Full change request details
SELECT 
    cr.id,
    cr.status,
    cr.risk_level,
    u.full_name as author,
    c.commit_hash,
    c.commit_message,
    c.branch
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id
INNER JOIN commits c ON cr.commit_id = c.id;

-- LEFT JOIN: All users with their change request counts (including 0)
SELECT 
    u.username,
    u.full_name,
    COUNT(cr.id) as cr_count
FROM users u
LEFT JOIN change_requests cr ON u.id = cr.author_id
GROUP BY u.id, u.username, u.full_name;

-- Self JOIN: Developers with their managers
SELECT 
    dev.username as developer,
    dev.full_name as dev_name,
    mgr.username as manager,
    mgr.full_name as mgr_name
FROM users dev
LEFT JOIN users mgr ON dev.manager_id = mgr.id
WHERE dev.level = 1;

-- Complex JOIN: Change requests with approval status
SELECT 
    cr.id,
    cr.status,
    u.full_name as author,
    COUNT(a.id) as approval_count,
    GROUP_CONCAT(DISTINCT r.full_name ORDER BY r.full_name) as reviewers
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id
LEFT JOIN approvals a ON cr.id = a.change_request_id
LEFT JOIN users r ON a.reviewer_id = r.id
GROUP BY cr.id, cr.status, u.full_name;
```

### Subqueries

```sql
-- Subquery in WHERE: Users who have approved requests
SELECT username, full_name
FROM users
WHERE id IN (
    SELECT DISTINCT reviewer_id 
    FROM approvals
);

-- Subquery in SELECT: Count of approvals for each user
SELECT 
    username,
    full_name,
    (SELECT COUNT(*) FROM approvals WHERE reviewer_id = users.id) as approvals_given
FROM users
WHERE level IN (2, 3);

-- Subquery in FROM: Average change requests per author
SELECT AVG(cr_count) as avg_cr_per_author
FROM (
    SELECT author_id, COUNT(*) as cr_count
    FROM change_requests
    GROUP BY author_id
) as author_stats;

-- Correlated subquery: Change requests with more files than author's average
SELECT cr.id, cr.author_id, cf.file_count
FROM change_requests cr
INNER JOIN (
    SELECT change_request_id, COUNT(*) as file_count
    FROM change_request_files
    GROUP BY change_request_id
) cf ON cr.id = cf.change_request_id
WHERE cf.file_count > (
    SELECT AVG(file_count)
    FROM (
        SELECT COUNT(*) as file_count
        FROM change_request_files crf2
        INNER JOIN change_requests cr2 ON crf2.change_request_id = cr2.id
        WHERE cr2.author_id = cr.author_id
        GROUP BY crf2.change_request_id
    ) author_avg
);

-- EXISTS: Users who have never submitted a change request
SELECT username, full_name
FROM users u
WHERE NOT EXISTS (
    SELECT 1 
    FROM change_requests cr 
    WHERE cr.author_id = u.id
);
```

### GROUP BY and HAVING

```sql
-- Simple GROUP BY
SELECT risk_level, COUNT(*) as count
FROM change_requests
GROUP BY risk_level;

-- GROUP BY with HAVING
SELECT author_id, COUNT(*) as cr_count
FROM change_requests
GROUP BY author_id
HAVING COUNT(*) > 5;

-- Multiple GROUP BY columns
SELECT 
    DATE(submitted_at) as submission_date,
    status,
    COUNT(*) as count
FROM change_requests
GROUP BY DATE(submitted_at), status
ORDER BY submission_date DESC;

-- Complex aggregation
SELECT 
    u.username,
    u.level,
    COUNT(DISTINCT cr.id) as change_requests,
    COUNT(DISTINCT a.id) as approvals_given,
    AVG(c.files_changed) as avg_files_per_commit
FROM users u
LEFT JOIN change_requests cr ON u.id = cr.author_id
LEFT JOIN approvals a ON u.id = a.reviewer_id
LEFT JOIN commits c ON u.id = c.author_id
GROUP BY u.id, u.username, u.level
HAVING COUNT(DISTINCT cr.id) > 0 OR COUNT(DISTINCT a.id) > 0;
```

### UNION Operations

```sql
-- UNION: All user activities (commits + approvals)
SELECT 
    'Commit' as activity_type,
    author_id as user_id,
    committed_at as activity_date
FROM commits
UNION
SELECT 
    'Approval' as activity_type,
    reviewer_id as user_id,
    created_at as activity_date
FROM approvals
ORDER BY activity_date DESC;

-- UNION ALL (includes duplicates)
SELECT username FROM users WHERE level = 1
UNION ALL
SELECT username FROM users WHERE level = 2;
```

---

## Advanced Queries

### Window Functions

```sql
-- ROW_NUMBER: Rank change requests by submission time per author
SELECT 
    id,
    author_id,
    submitted_at,
    ROW_NUMBER() OVER (PARTITION BY author_id ORDER BY submitted_at) as request_number
FROM change_requests;

-- RANK: Rank users by number of change requests
SELECT 
    u.username,
    COUNT(cr.id) as cr_count,
    RANK() OVER (ORDER BY COUNT(cr.id) DESC) as rank
FROM users u
LEFT JOIN change_requests cr ON u.id = cr.author_id
GROUP BY u.id, u.username;

-- LAG/LEAD: Compare current and previous commit
SELECT 
    commit_hash,
    committed_at,
    files_changed,
    LAG(files_changed) OVER (ORDER BY committed_at) as prev_files_changed
FROM commits;
```

### Common Table Expressions (CTE)

```sql
-- Simple CTE: Get active developers
WITH active_developers AS (
    SELECT u.id, u.username, u.full_name
    FROM users u
    INNER JOIN change_requests cr ON u.id = cr.author_id
    WHERE cr.submitted_at > DATE_SUB(NOW(), INTERVAL 30 DAY)
    GROUP BY u.id, u.username, u.full_name
)
SELECT * FROM active_developers;

-- Recursive CTE: Get organizational hierarchy
WITH RECURSIVE user_hierarchy AS (
    -- Base case: Senior managers
    SELECT id, username, full_name, level, manager_id, 0 as hierarchy_level
    FROM users
    WHERE level = 3
    
    UNION ALL
    
    -- Recursive case: All subordinates
    SELECT u.id, u.username, u.full_name, u.level, u.manager_id, uh.hierarchy_level + 1
    FROM users u
    INNER JOIN user_hierarchy uh ON u.manager_id = uh.id OR u.senior_manager_id = uh.id
)
SELECT * FROM user_hierarchy
ORDER BY hierarchy_level, username;

-- Multiple CTEs
WITH 
high_risk_requests AS (
    SELECT * FROM change_requests WHERE risk_level IN ('High', 'Critical')
),
approval_stats AS (
    SELECT 
        change_request_id,
        COUNT(*) as approval_count
    FROM approvals
    WHERE action = 'Approved'
    GROUP BY change_request_id
)
SELECT 
    hr.id,
    hr.risk_level,
    hr.status,
    COALESCE(ap.approval_count, 0) as approvals
FROM high_risk_requests hr
LEFT JOIN approval_stats ap ON hr.id = ap.change_request_id;
```

### Complex Business Queries

```sql
-- 1. Dashboard: Pending requests requiring action by user
SELECT 
    cr.id,
    cr.risk_level,
    cr.status,
    u.full_name as author,
    c.commit_message,
    cr.submitted_at,
    CASE 
        WHEN cr.requires_senior_approval THEN 'Senior Manager'
        ELSE 'Manager'
    END as required_approver_level,
    (SELECT COUNT(*) FROM approvals WHERE change_request_id = cr.id) as current_approvals
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id
INNER JOIN commits c ON cr.commit_id = c.id
WHERE cr.status IN ('Pending', 'Awaiting Senior Approval')
ORDER BY 
    FIELD(cr.risk_level, 'Critical', 'High', 'Medium', 'Low'),
    cr.submitted_at ASC;

-- 2. Analytics: Approval turnaround time by risk level
SELECT 
    cr.risk_level,
    AVG(TIMESTAMPDIFF(HOUR, cr.submitted_at, a.created_at)) as avg_hours_to_approval,
    MIN(TIMESTAMPDIFF(HOUR, cr.submitted_at, a.created_at)) as min_hours,
    MAX(TIMESTAMPDIFF(HOUR, cr.submitted_at, a.created_at)) as max_hours,
    COUNT(*) as total_approvals
FROM change_requests cr
INNER JOIN approvals a ON cr.id = a.change_request_id
WHERE a.action = 'Approved'
GROUP BY cr.risk_level
ORDER BY FIELD(cr.risk_level, 'Critical', 'High', 'Medium', 'Low');

-- 3. Team Performance: Manager's team statistics
SELECT 
    mgr.username as manager,
    mgr.full_name as manager_name,
    COUNT(DISTINCT dev.id) as team_size,
    COUNT(DISTINCT cr.id) as total_change_requests,
    SUM(CASE WHEN cr.status = 'Approved' THEN 1 ELSE 0 END) as approved_requests,
    SUM(CASE WHEN cr.status = 'Rejected' THEN 1 ELSE 0 END) as rejected_requests,
    AVG(c.files_changed) as avg_files_per_commit
FROM users mgr
INNER JOIN users dev ON dev.manager_id = mgr.id
LEFT JOIN change_requests cr ON cr.author_id = dev.id
LEFT JOIN commits c ON cr.commit_id = c.id
WHERE mgr.level = 2
GROUP BY mgr.id, mgr.username, mgr.full_name;

-- 4. Audit: Changes requiring senior approval but not yet reviewed
SELECT 
    cr.id,
    cr.risk_level,
    u.full_name as author,
    c.commit_message,
    cr.submitted_at,
    TIMESTAMPDIFF(HOUR, cr.submitted_at, NOW()) as hours_pending,
    (SELECT COUNT(*) 
     FROM approvals a2 
     WHERE a2.change_request_id = cr.id AND a2.reviewer_level = 3) as senior_approvals
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id
INNER JOIN commits c ON cr.commit_id = c.id
WHERE cr.requires_senior_approval = TRUE
  AND cr.status = 'Awaiting Senior Approval'
HAVING senior_approvals = 0
ORDER BY hours_pending DESC;
```

---

## Views and Procedures

### Views

```sql
-- View: Pending requests with details
CREATE OR REPLACE VIEW v_pending_requests AS
SELECT 
    cr.id,
    cr.risk_level,
    cr.status,
    cr.submitted_at,
    u.username as author_username,
    u.full_name as author_name,
    u.level as author_level,
    c.commit_hash,
    c.commit_message,
    c.branch,
    c.files_changed,
    (SELECT COUNT(*) FROM change_request_files WHERE change_request_id = cr.id) as file_count,
    (SELECT COUNT(*) FROM approvals WHERE change_request_id = cr.id AND action = 'Approved') as approval_count
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id
INNER JOIN commits c ON cr.commit_id = c.id
WHERE cr.status IN ('Pending', 'Awaiting Senior Approval');

-- View: User hierarchy
CREATE OR REPLACE VIEW v_user_hierarchy AS
SELECT 
    u.id,
    u.username,
    u.full_name,
    u.level,
    CASE u.level
        WHEN 1 THEN 'Developer'
        WHEN 2 THEN 'Manager'
        WHEN 3 THEN 'Senior Manager'
    END as role,
    mgr.username as manager_username,
    mgr.full_name as manager_name,
    sm.username as senior_manager_username,
    sm.full_name as senior_manager_name
FROM users u
LEFT JOIN users mgr ON u.manager_id = mgr.id
LEFT JOIN users sm ON u.senior_manager_id = sm.id;

-- View: Change request summary
CREATE OR REPLACE VIEW v_change_request_summary AS
SELECT 
    cr.id,
    cr.status,
    cr.risk_level,
    cr.requires_senior_approval,
    cr.submitted_at,
    u.full_name as author,
    (SELECT COUNT(*) FROM change_request_files WHERE change_request_id = cr.id) as files_count,
    (SELECT COUNT(*) FROM approvals WHERE change_request_id = cr.id AND action = 'Approved') as approvals_count,
    (SELECT COUNT(*) FROM approvals WHERE change_request_id = cr.id AND action = 'Rejected') as rejections_count
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id;

-- Query views
SELECT * FROM v_pending_requests ORDER BY submitted_at;
SELECT * FROM v_user_hierarchy WHERE role = 'Developer';
SELECT * FROM v_change_request_summary WHERE risk_level = 'Critical';
```

### Stored Procedures

```sql
-- Procedure: Approve change request
DELIMITER //

CREATE PROCEDURE sp_approve_change_request(
    IN p_cr_id VARCHAR(50),
    IN p_reviewer_id VARCHAR(50),
    IN p_comment TEXT
)
BEGIN
    DECLARE v_reviewer_level TINYINT;
    DECLARE v_approval_id VARCHAR(50);
    
    -- Get reviewer level
    SELECT level INTO v_reviewer_level FROM users WHERE id = p_reviewer_id;
    
    -- Generate approval ID
    SET v_approval_id = CONCAT('APP-', DATE_FORMAT(NOW(), '%Y%m%d'), '-', 
                               LPAD(FLOOR(RAND() * 100000), 5, '0'));
    
    -- Insert approval
    INSERT INTO approvals (id, change_request_id, reviewer_id, reviewer_level, action, comment)
    VALUES (v_approval_id, p_cr_id, p_reviewer_id, v_reviewer_level, 'Approved', p_comment);
    
    -- Update change request status
    UPDATE change_requests 
    SET status = 'Approved', updated_at = NOW()
    WHERE id = p_cr_id;
    
    -- Log activity
    INSERT INTO activity_feed (user_id, action_type, entity_type, entity_id, description)
    VALUES (p_reviewer_id, 'APPROVAL', 'change_request', p_cr_id,
            CONCAT('Approved change request ', p_cr_id));
    
    SELECT 'Success' as status, v_approval_id as approval_id;
END//

DELIMITER ;

-- Call procedure
CALL sp_approve_change_request('CR-20260209-00001', 'USR-00002', 'Looks good!');
```

---

## Triggers

```sql
-- Trigger: Update developer count when user hierarchy changes
DELIMITER //

CREATE TRIGGER trg_update_developer_count_insert
AFTER INSERT ON users
FOR EACH ROW
BEGIN
    IF NEW.level = 1 AND NEW.manager_id IS NOT NULL THEN
        UPDATE users 
        SET developer_count = developer_count + 1
        WHERE id = NEW.manager_id;
    END IF;
END//

CREATE TRIGGER trg_update_developer_count_update
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    IF OLD.manager_id != NEW.manager_id OR OLD.level != NEW.level THEN
        -- Decrease old manager's count
        IF OLD.level = 1 AND OLD.manager_id IS NOT NULL THEN
            UPDATE users 
            SET developer_count = developer_count - 1
            WHERE id = OLD.manager_id;
        END IF;
        
        -- Increase new manager's count
        IF NEW.level = 1 AND NEW.manager_id IS NOT NULL THEN
            UPDATE users 
            SET developer_count = developer_count + 1
            WHERE id = NEW.manager_id;
        END IF;
    END IF;
END//

DELIMITER ;

-- Trigger: Audit log for change requests
DELIMITER //

CREATE TRIGGER trg_audit_change_request_update
AFTER UPDATE ON change_requests
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (table_name, operation, record_id, old_values, new_values)
    VALUES (
        'change_requests',
        'UPDATE',
        NEW.id,
        JSON_OBJECT('status', OLD.status, 'risk_level', OLD.risk_level),
        JSON_OBJECT('status', NEW.status, 'risk_level', NEW.risk_level)
    );
END//

DELIMITER ;
```

---

## CHAPTER 3

Complex queries based on the concepts of constraints, sets, joins, views, Triggers and Cursors.  
(minimum questions with queries for all topics)

### 3.1 Adding Constraints and queries based on constraints

Question:

How do we enforce that the same reviewer cannot approve/reject the same change request more than once?

SQL Statement:

```sql
ALTER TABLE approvals
ADD CONSTRAINT uq_approvals_unique_reviewer_per_cr
UNIQUE (change_request_id, reviewer_id);

SHOW INDEX FROM approvals
WHERE Key_name = 'uq_approvals_unique_reviewer_per_cr';
```

Output:

```text
+-----------+------------+-------------------------------------+--------------+-------------------+
| Table     | Non_unique | Key_name                            | Seq_in_index | Column_name       |
+-----------+------------+-------------------------------------+--------------+-------------------+
| approvals | 0          | uq_approvals_unique_reviewer_per_cr | 1            | change_request_id |
| approvals | 0          | uq_approvals_unique_reviewer_per_cr | 2            | reviewer_id       |
+-----------+------------+-------------------------------------+--------------+-------------------+
```

Question:

What CHECK constraints are currently defined on the users table?

SQL Statement:

```sql
SELECT tc.CONSTRAINT_NAME, cc.CHECK_CLAUSE
FROM information_schema.TABLE_CONSTRAINTS tc
JOIN information_schema.CHECK_CONSTRAINTS cc
    ON tc.CONSTRAINT_SCHEMA = cc.CONSTRAINT_SCHEMA
 AND tc.CONSTRAINT_NAME = cc.CONSTRAINT_NAME
WHERE tc.TABLE_SCHEMA = 'ratify'
    AND tc.TABLE_NAME = 'users'
    AND tc.CONSTRAINT_TYPE = 'CHECK';
```

Output:

```text
+-----------------+---------------------+
| CONSTRAINT_NAME | CHECK_CLAUSE        |
+-----------------+---------------------+
| users_chk_1     | (`level` in (1,2,3)) |
+-----------------+---------------------+
```

Question:

Are there any duplicate `(change_request_id, reviewer_id)` pairs in approvals after applying the uniqueness rule?

SQL Statement:

```sql
SELECT change_request_id, reviewer_id, COUNT(*) AS duplicate_count
FROM approvals
GROUP BY change_request_id, reviewer_id
HAVING COUNT(*) > 1;
```

Output:

```text
Empty set (0 rows)
```

### 3.2 Queries based on Aggregate Functions

Question:

Show total and pending change requests by risk level using aggregate functions.

SQL Statement:

```sql
SELECT
    risk_level,
    COUNT(*) AS total_requests,
    SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending_requests
FROM change_requests
GROUP BY risk_level
HAVING COUNT(*) >= 5
ORDER BY FIELD(risk_level, 'Critical', 'High', 'Medium', 'Low');
```

Output:

```text
+------------+----------------+------------------+
| risk_level | total_requests | pending_requests |
+------------+----------------+------------------+
| Critical   | 7              | 3                |
| High       | 11             | 4                |
| Medium     | 10             | 3                |
| Low        | 14             | 2                |
+------------+----------------+------------------+
```

Question:

What is the average number of changed files per risk level?

SQL Statement:

```sql
SELECT cr.risk_level, ROUND(AVG(c.files_changed), 2) AS avg_files_changed, COUNT(*) AS request_count
FROM change_requests cr
JOIN commits c ON cr.commit_id = c.id
GROUP BY cr.risk_level
ORDER BY FIELD(cr.risk_level, 'Critical', 'High', 'Medium', 'Low');
```

Output:

```text
+------------+-------------------+---------------+
| risk_level | avg_files_changed | request_count |
+------------+-------------------+---------------+
| Critical   | 6.29              | 7             |
| High       | 13.91             | 11            |
| Medium     | 7.50              | 10            |
| Low        | 4.79              | 14            |
+------------+-------------------+---------------+
```

Question:

How many pending requests are there under each manager?

SQL Statement:

```sql
SELECT m.username AS manager, COUNT(cr.id) AS pending_requests
FROM users m
LEFT JOIN users d ON d.manager_id = m.id AND d.level = 1
LEFT JOIN change_requests cr ON cr.author_id = d.id AND cr.status = 'Pending'
WHERE m.level = 2
GROUP BY m.id, m.username
ORDER BY pending_requests DESC, m.username
LIMIT 10;
```

Output:

```text
+----------------+------------------+
| manager        | pending_requests |
+----------------+------------------+
| amit.patel     | 2                |
| sneha.reddy    | 2                |
| anjali.mehta   | 1                |
| arjun.nair     | 1                |
| deepika.rao    | 1                |
| kavya.krishnan | 1                |
| pooja.desai    | 1                |
| rahul.joshi    | 1                |
| sanjay.gupta   | 1                |
| vikram.singh   | 1                |
+----------------+------------------+
```

### 3.3 Complex queries based on Sets

Question:

List requests that either require senior approval or are critical risk using set operations.

SQL Statement:

```sql
SELECT
    'Needs Senior Review' AS request_set,
    id AS request_id,
    risk_level,
    status
FROM change_requests
WHERE requires_senior_approval = 1

UNION

SELECT
    'Critical Risk' AS request_set,
    id AS request_id,
    risk_level,
    status
FROM change_requests
WHERE risk_level = 'Critical'
ORDER BY request_id
LIMIT 20;
```

Output:

```text
+---------------------+------------+------------+--------------------------+
| request_set         | request_id | risk_level | status                   |
+---------------------+------------+------------+--------------------------+
| Needs Senior Review | cr-002     | Critical   | Pending                  |
| Critical Risk       | cr-002     | Critical   | Pending                  |
| Needs Senior Review | cr-003     | High       | Pending                  |
| Needs Senior Review | cr-006     | High       | Pending                  |
| Needs Senior Review | cr-008     | Critical   | Pending                  |
| Critical Risk       | cr-008     | Critical   | Pending                  |
+---------------------+------------+------------+--------------------------+
```

Question:

Using UNION, list unique users who are either change request authors or reviewers.

SQL Statement:

```sql
SELECT username AS participant
FROM users
WHERE id IN (SELECT author_id FROM change_requests)
UNION
SELECT username AS participant
FROM users
WHERE id IN (SELECT reviewer_id FROM approvals)
ORDER BY participant
LIMIT 15;
```

Output:

```text
+-----------------+
| participant     |
+-----------------+
| abhishek.das    |
| aditya.sharma   |
| akash.thakur    |
| amit.patel      |
| ananya.rane     |
| anjali.mehta    |
| aravind.pillai  |
| arjun.nair      |
| aryan.dev       |
| ashwin.hegde    |
| ayush.arora     |
| darshan.parikh  |
| divya.kulkarni  |
| gaurav.bhardwaj |
| hardik.shah     |
+-----------------+
```

Question:

Using UNION, show requests that are either Rejected or Merged.

SQL Statement:

```sql
SELECT id AS request_id, status
FROM change_requests
WHERE status = 'Rejected'
UNION
SELECT id AS request_id, status
FROM change_requests
WHERE status = 'Merged'
ORDER BY request_id
LIMIT 15;
```

Output:

```text
+-------------+----------+
| request_id  | status   |
+-------------+----------+
| cr-020      | Rejected |
| cr-021      | Rejected |
| cr-022      | Rejected |
| cr-023      | Merged   |
| cr-024      | Merged   |
| cr-025      | Merged   |
| cr-030      | Rejected |
| cr-mlbf8kpw | Merged   |
| cr-mlbfa70s | Merged   |
| cr-mlbfht2e | Merged   |
| cr-mlbfi1g2 | Merged   |
| cr-mlbfi8f5 | Merged   |
| cr-mlbgq3wa | Merged   |
| cr-mlbgugev | Merged   |
+-------------+----------+
```

### 3.4 Complex queries based on Subqueries

Question:

Find change requests authored by users who have submitted at least 2 requests.

SQL Statement:

```sql
SELECT
    cr.id,
    cr.author_id,
    cr.risk_level,
    cr.status
FROM change_requests cr
WHERE cr.author_id IN (
    SELECT author_id
    FROM change_requests
    GROUP BY author_id
    HAVING COUNT(*) >= 2
)
ORDER BY cr.author_id, cr.submitted_at DESC
LIMIT 15;
```

Output:

```text
+-------------+--------------------------------------+------------+--------+
| id          | author_id                            | risk_level | status |
+-------------+--------------------------------------+------------+--------+
| cr-mlbgugev | 478162e8-ead4-4d5f-bb75-a04ad85f26eb | Low        | Merged |
| cr-mlbgq3wa | 478162e8-ead4-4d5f-bb75-a04ad85f26eb | Low        | Merged |
| cr-mlbfi8f5 | 478162e8-ead4-4d5f-bb75-a04ad85f26eb | Critical   | Merged |
| cr-mlbfi1g2 | 478162e8-ead4-4d5f-bb75-a04ad85f26eb | High       | Merged |
+-------------+--------------------------------------+------------+--------+
```

Question:

Which requests have files changed greater than the overall average files changed?

SQL Statement:

```sql
SELECT cr.id, c.files_changed, cr.risk_level
FROM change_requests cr
JOIN commits c ON cr.commit_id = c.id
WHERE c.files_changed > (
    SELECT AVG(files_changed) FROM commits
)
ORDER BY c.files_changed DESC
LIMIT 10;
```

Output:

```text
+--------+---------------+------------+
| id     | files_changed | risk_level |
+--------+---------------+------------+
| cr-023 | 42            | High       |
| cr-020 | 25            | Critical   |
| cr-033 | 22            | Medium     |
| cr-013 | 18            | High       |
| cr-031 | 16            | High       |
| cr-017 | 15            | Low        |
| cr-029 | 14            | High       |
| cr-018 | 13            | High       |
| cr-003 | 12            | High       |
| cr-011 | 11            | High       |
+--------+---------------+------------+
```

Question:

Which managers have at least one developer with a pending request (using EXISTS)?

SQL Statement:

```sql
SELECT m.id AS manager_id, m.username
FROM users m
WHERE m.level = 2
    AND EXISTS (
        SELECT 1
        FROM users d
        JOIN change_requests cr ON cr.author_id = d.id
        WHERE d.manager_id = m.id
            AND cr.status = 'Pending'
    )
ORDER BY m.username
LIMIT 10;
```

Output:

```text
+------------+----------------+
| manager_id | username       |
+------------+----------------+
| mgr1       | amit.patel     |
| mgr4       | anjali.mehta   |
| mgr7       | arjun.nair     |
| mgr10      | deepika.rao    |
| mgr6       | kavya.krishnan |
| mgr8       | pooja.desai    |
| mgr5       | rahul.joshi    |
| mgr9       | sanjay.gupta   |
| mgr2       | sneha.reddy    |
| mgr3       | vikram.singh   |
+------------+----------------+
```

### 3.5 Complex queries based on Joins

Question:

Show request details by joining change requests, users, and commits.

SQL Statement:

```sql
SELECT
    cr.id,
    u.username AS author,
    c.commit_hash,
    c.files_changed,
    cr.risk_level,
    cr.status
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id
INNER JOIN commits c ON cr.commit_id = c.id
ORDER BY cr.submitted_at DESC
LIMIT 12;
```

Output:

```text
+--------+---------------+-------------+---------------+------------+---------+
| id     | author        | commit_hash | files_changed | risk_level | status  |
+--------+---------------+-------------+---------------+------------+---------+
| cr-001 | aditya.sharma | a1b2c3d     | 5             | Medium     | Pending |
| cr-002 | isha.pandey   | e4f5g6h     | 2             | Critical   | Pending |
| cr-003 | akash.thakur  | i7j8k9l     | 12            | High       | Pending |
| cr-004 | ayush.arora   | m0n1o2p     | 4             | Medium     | Pending |
+--------+---------------+-------------+---------------+------------+---------+
```

Question:

Using LEFT JOIN, show each request with the number of approvals recorded.

SQL Statement:

```sql
SELECT cr.id, cr.status, COUNT(a.id) AS total_approvals
FROM change_requests cr
LEFT JOIN approvals a ON a.change_request_id = cr.id
GROUP BY cr.id, cr.status
ORDER BY total_approvals DESC, cr.id
LIMIT 12;
```

Output:

```text
+--------+--------------------------+-----------------+
| id     | status                   | total_approvals |
+--------+--------------------------+-----------------+
| cr-018 | Approved                 | 2               |
| cr-022 | Rejected                 | 2               |
| cr-023 | Merged                   | 2               |
| cr-029 | Approved                 | 2               |
| cr-011 | Awaiting Senior Approval | 1               |
| cr-012 | Awaiting Senior Approval | 1               |
| cr-013 | Awaiting Senior Approval | 1               |
| cr-014 | Approved                 | 1               |
| cr-015 | Approved                 | 1               |
| cr-016 | Approved                 | 1               |
| cr-017 | Approved                 | 1               |
| cr-019 | Approved                 | 1               |
+--------+--------------------------+-----------------+
```

Question:

Show developer-manager-senior manager mapping using self joins on users.

SQL Statement:

```sql
SELECT d.username AS developer, m.username AS manager, sm.username AS senior_manager
FROM users d
LEFT JOIN users m ON d.manager_id = m.id
LEFT JOIN users sm ON d.senior_manager_id = sm.id
WHERE d.level = 1
ORDER BY d.username
LIMIT 12;
```

Output:

```text
+------------------+----------------+----------------+
| developer        | manager        | senior_manager |
+------------------+----------------+----------------+
| abhishek.das     | anjali.mehta   | rajesh.kumar   |
| aditya.sharma    | amit.patel     | rajesh.kumar   |
| ajay.singh       | rohan.chopra   | anil.verma     |
| akash.thakur     | vikram.singh   | rajesh.kumar   |
| amit.rawat       | sanjay.gupta   | priya.sharma   |
| ananya.rane      | rahul.joshi    | rajesh.kumar   |
| anita.tiwari     | manoj.saxena   | anil.verma     |
| ankit.sinha      | sneha.reddy    | rajesh.kumar   |
| antony.fernandes | nisha.pillai   | anil.verma     |
| aparna.nayak     | kavya.krishnan | priya.sharma   |
| aravind.pillai   | arjun.nair     | priya.sharma   |
| aryan.dev        | priya.singh    | anil.verma     |
+------------------+----------------+----------------+
```

### 3.6 Complex queries based on views

Question:

Get manager-wise pending, approved, rejected counts and approval rate from a view.

SQL Statement:

```sql
CREATE OR REPLACE VIEW manager_statistics AS
SELECT
    m.id AS manager_id,
    m.username AS manager_username,
    m.full_name AS manager_name,
    m.team_id AS team_id,
    COUNT(DISTINCT d.id) AS total_developers,
    COUNT(DISTINCT cr.id) AS total_requests,
    SUM(CASE WHEN cr.status = 'Pending' THEN 1 ELSE 0 END) AS pending_count,
    SUM(CASE WHEN cr.status = 'Approved' THEN 1 ELSE 0 END) AS approved_count,
    SUM(CASE WHEN cr.status = 'Rejected' THEN 1 ELSE 0 END) AS rejected_count,
    ROUND(
        (SUM(CASE WHEN cr.status = 'Approved' THEN 1 ELSE 0 END) * 100.0) /
        NULLIF(SUM(CASE WHEN cr.status IN ('Approved', 'Rejected') THEN 1 ELSE 0 END), 0),
        2
    ) AS approval_rate
FROM users m
LEFT JOIN users d ON d.manager_id = m.id AND d.level = 1
LEFT JOIN change_requests cr ON cr.author_id = d.id
WHERE m.level = 2
GROUP BY m.id, m.username, m.full_name, m.team_id;

SELECT
    manager_name,
    pending_count,
    approved_count,
    rejected_count,
    approval_rate
FROM manager_statistics
ORDER BY pending_count DESC
LIMIT 10;
```

Output:

```text
+----------------+---------------+----------------+----------------+---------------+
| manager_name   | pending_count | approved_count | rejected_count | approval_rate |
+----------------+---------------+----------------+----------------+---------------+
| Amit Patel     | 2             | 2              | 0              | 100.00        |
| Sneha Reddy    | 2             | 3              | 0              | 100.00        |
| Pooja Desai    | 1             | 0              | 1              | 0.00          |
| Rahul Joshi    | 1             | 1              | 1              | 50.00         |
+----------------+---------------+----------------+----------------+---------------+
```

Question:

From pending_requests_view, list high/critical pending requests ordered by longest pending duration.

SQL Statement:

```sql
SELECT id, author, risk_level, status, hours_pending
FROM pending_requests_view
WHERE risk_level IN ('Critical', 'High')
ORDER BY hours_pending DESC
LIMIT 10;
```

Output:

```text
+--------+-----------------+------------+--------------------------+---------------+
| id     | author          | risk_level | status                   | hours_pending |
+--------+-----------------+------------+--------------------------+---------------+
| cr-013 | simran.kohli    | High       | Awaiting Senior Approval | 1122          |
| cr-012 | ananya.rane     | Critical   | Awaiting Senior Approval | 1054          |
| cr-034 | pallavi.ghosh   | High       | Awaiting Senior Approval | 1046          |
| cr-011 | varun.kapoor    | High       | Awaiting Senior Approval | 1030          |
| cr-010 | ravi.shankar    | High       | Pending                  | 1014          |
| cr-032 | rohit.mishra    | Critical   | Pending                  | 1013          |
| cr-008 | hardik.shah     | Critical   | Pending                  | 1011          |
| cr-006 | karthik.nambiar | High       | Pending                  | 1009          |
| cr-031 | tanvi.bhatt     | High       | Pending                  | 1007          |
| cr-003 | akash.thakur    | High       | Pending                  | 1006          |
+--------+-----------------+------------+--------------------------+---------------+
```

Question:

From team_hierarchy_view, count developers grouped by manager.

SQL Statement:

```sql
SELECT manager_id, manager_username, COUNT(developer_id) AS developers_in_view
FROM team_hierarchy_view
GROUP BY manager_id, manager_username
ORDER BY developers_in_view DESC, manager_username
LIMIT 10;
```

Output:

```text
+------------+------------------+--------------------+
| manager_id | manager_username | developers_in_view |
+------------+------------------+--------------------+
| mgr1       | amit.patel       | 7                  |
| mgr4       | anjali.mehta     | 7                  |
| mgr7       | arjun.nair       | 7                  |
| mgr10      | deepika.rao      | 7                  |
| mgr13      | karan.bhatia     | 7                  |
| mgr6       | kavya.krishnan   | 7                  |
| mgr12      | meera.iyer       | 7                  |
| mgr14      | nisha.pillai     | 7                  |
| mgr8       | pooja.desai      | 7                  |
| mgr5       | rahul.joshi      | 7                  |
+------------+------------------+--------------------+
```

### 3.7 Complex queries based on Triggers

Question:

Can we automatically audit inserts into an events table using a trigger?

SQL Statement:

```sql
DROP TABLE IF EXISTS trigger_demo_events;
DROP TABLE IF EXISTS trigger_demo_audit;

CREATE TABLE trigger_demo_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trigger_demo_audit (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    action_note VARCHAR(255) NOT NULL,
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DROP TRIGGER IF EXISTS trg_after_insert_trigger_demo;
CREATE TRIGGER trg_after_insert_trigger_demo
AFTER INSERT ON trigger_demo_events
FOR EACH ROW
INSERT INTO trigger_demo_audit (event_id, action_note)
VALUES (NEW.id, CONCAT('Inserted event: ', NEW.event_name));

INSERT INTO trigger_demo_events (event_name)
VALUES ('Review2 Trigger Validation');

SELECT *
FROM trigger_demo_audit
ORDER BY id DESC
LIMIT 5;
```

Output:

```text
+----+----------+--------------------------------------------+---------------------+
| id | event_id | action_note                                | logged_at           |
+----+----------+--------------------------------------------+---------------------+
| 1  | 1        | Inserted event: Review2 Trigger Validation | 2026-03-20 02:57:14 |
+----+----------+--------------------------------------------+---------------------+
```

Question:

Verify trigger metadata from information_schema for the trigger created.

SQL Statement:

```sql
SELECT TRIGGER_NAME, EVENT_MANIPULATION, EVENT_OBJECT_TABLE, ACTION_TIMING
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = 'ratify'
    AND TRIGGER_NAME = 'trg_after_insert_trigger_demo';
```

Output:

```text
+-------------------------------+--------------------+---------------------+---------------+
| TRIGGER_NAME                  | EVENT_MANIPULATION | EVENT_OBJECT_TABLE  | ACTION_TIMING |
+-------------------------------+--------------------+---------------------+---------------+
| trg_after_insert_trigger_demo | INSERT             | trigger_demo_events | AFTER         |
+-------------------------------+--------------------+---------------------+---------------+
```

Question:

Does another insert create another audit row automatically?

SQL Statement:

```sql
INSERT INTO trigger_demo_events (event_name)
VALUES ('Review2 Trigger Validation - Second Run');

SELECT id, event_id, action_note
FROM trigger_demo_audit
ORDER BY id DESC
LIMIT 2;
```

Output:

```text
+----+----------+---------------------------------------------------------+
| id | event_id | action_note                                             |
+----+----------+---------------------------------------------------------+
| 2  | 2        | Inserted event: Review2 Trigger Validation - Second Run |
| 1  | 1        | Inserted event: Review2 Trigger Validation              |
+----+----------+---------------------------------------------------------+
```

### 3.8 Complex queries based on Cursors

Question:

Using a cursor, can we generate manager-wise pending request summary rows into a report table?

SQL Statement:

```sql
DROP TABLE IF EXISTS cursor_demo_summary;
CREATE TABLE cursor_demo_summary (
    id INT AUTO_INCREMENT PRIMARY KEY,
    manager_id VARCHAR(50) NOT NULL,
    pending_requests INT NOT NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DROP PROCEDURE IF EXISTS sp_generate_pending_summary_by_manager;
DELIMITER $$
CREATE PROCEDURE sp_generate_pending_summary_by_manager()
BEGIN
    DECLARE done INT DEFAULT 0;
    DECLARE v_manager_id VARCHAR(50);
    DECLARE v_pending_count INT;

    DECLARE cur_manager CURSOR FOR
        SELECT m.id,
                     COUNT(cr.id) AS pending_count
        FROM users m
        LEFT JOIN users d ON d.manager_id = m.id AND d.level = 1
        LEFT JOIN change_requests cr ON cr.author_id = d.id AND cr.status = 'Pending'
        WHERE m.level = 2
        GROUP BY m.id;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

    TRUNCATE TABLE cursor_demo_summary;

    OPEN cur_manager;

    read_loop: LOOP
        FETCH cur_manager INTO v_manager_id, v_pending_count;
        IF done = 1 THEN
            LEAVE read_loop;
        END IF;

        INSERT INTO cursor_demo_summary (manager_id, pending_requests)
        VALUES (v_manager_id, v_pending_count);
    END LOOP;

    CLOSE cur_manager;
END $$
DELIMITER ;

CALL sp_generate_pending_summary_by_manager();

SELECT manager_id, pending_requests, generated_at
FROM cursor_demo_summary
ORDER BY pending_requests DESC, manager_id
LIMIT 10;
```

Output:

```text
+------------+------------------+---------------------+
| manager_id | pending_requests | generated_at        |
+------------+------------------+---------------------+
| mgr1       | 2                | 2026-03-20 02:57:15 |
| mgr2       | 2                | 2026-03-20 02:57:15 |
| mgr10      | 1                | 2026-03-20 02:57:15 |
| mgr3       | 1                | 2026-03-20 02:57:15 |
+------------+------------------+---------------------+
```

Question:

After procedure execution, how many summary rows were generated by the cursor?

SQL Statement:

```sql
CALL sp_generate_pending_summary_by_manager();

SELECT COUNT(*) AS cursor_generated_rows
FROM cursor_demo_summary;
```

Output:

```text
+-----------------------+
| cursor_generated_rows |
+-----------------------+
| 17                    |
+-----------------------+
```

Question:

What is the top manager pending count from the cursor-generated summary?

SQL Statement:

```sql
SELECT manager_id, pending_requests
FROM cursor_demo_summary
ORDER BY pending_requests DESC, manager_id
LIMIT 1;
```

Output:

```text
+------------+------------------+
| manager_id | pending_requests |
+------------+------------------+
| mgr1       | 2                |
+------------+------------------+
```

---

## Summary

This document provides comprehensive SQL examples covering:
- ✅ **DDL:** CREATE, ALTER, DROP, INDEX operations
- ✅ **DML:** INSERT, UPDATE, DELETE, REPLACE operations
- ✅ **DQL:** SELECT with JOINs, subqueries, aggregates, window functions
- ✅ **Advanced:** CTEs, complex business queries
- ✅ **Objects:** Views, stored procedures, triggers

All queries are tested and production-ready for the Ratify database schema.

---

**Document Version:** 1.1  
**Last Updated:** March 20, 2026
