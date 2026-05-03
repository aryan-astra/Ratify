-- =====================================================
-- Ratify Database Schema (Hierarchical 3-Tier System)
-- MySQL Database for Code Change Approval System
-- Three-tier structure: Senior Managers -> Managers -> Developers
-- =====================================================

-- Create database
CREATE DATABASE IF NOT EXISTS ratify CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ratify;

-- Drop existing views first (to avoid dependency issues)
DROP VIEW IF EXISTS team_hierarchy_view;
DROP VIEW IF EXISTS change_request_details_view;
DROP VIEW IF EXISTS pending_requests_view;

-- Drop existing tables (in reverse dependency order)
DROP TABLE IF EXISTS activity_feed;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS merge_status;
DROP TABLE IF EXISTS approvals;
DROP TABLE IF EXISTS change_request_files;
DROP TABLE IF EXISTS change_requests;
DROP TABLE IF EXISTS commits;
DROP TABLE IF EXISTS users;

-- =====================================================
-- Table: users (3-tier hierarchy)
-- Level 1: Developer
-- Level 2: Manager
-- Level 3: Senior Manager
-- =====================================================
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
    INDEX idx_username (username),
    INDEX idx_level (level),
    INDEX idx_manager_id (manager_id),
    INDEX idx_senior_manager_id (senior_manager_id),
    INDEX idx_team_id (team_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add foreign keys after table creation
ALTER TABLE users
    ADD CONSTRAINT fk_users_manager FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_users_senior_manager FOREIGN KEY (senior_manager_id) REFERENCES users(id) ON DELETE SET NULL;

-- =====================================================
-- Table: commits
-- =====================================================
CREATE TABLE IF NOT EXISTS commits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    commit_hash VARCHAR(40) NOT NULL UNIQUE,
    author_id VARCHAR(50) NOT NULL,
    commit_message TEXT NOT NULL,
    branch VARCHAR(255) NOT NULL,
    files_changed INT NOT NULL DEFAULT 0,
    committed_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_commit_hash (commit_hash),
    INDEX idx_author_id (author_id),
    INDEX idx_branch (branch),
    INDEX idx_committed_at (committed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: change_requests
-- =====================================================
CREATE TABLE IF NOT EXISTS change_requests (
    id VARCHAR(50) PRIMARY KEY,
    commit_id INT NOT NULL,
    author_id VARCHAR(50) NOT NULL,
    risk_level ENUM('Low', 'Medium', 'High', 'Critical') NOT NULL,
    status ENUM('Pending', 'Approved', 'Rejected', 'Merged', 'Conflict', 'Awaiting Senior Approval') NOT NULL DEFAULT 'Pending',
    requires_senior_approval BOOLEAN DEFAULT FALSE,
    submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (commit_id) REFERENCES commits(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_author_id (author_id),
    INDEX idx_status (status),
    INDEX idx_risk_level (risk_level),
    INDEX idx_submitted_at (submitted_at),
    INDEX idx_status_submitted (status, submitted_at),
    INDEX idx_requires_senior_approval (requires_senior_approval)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: change_request_files
-- =====================================================
CREATE TABLE IF NOT EXISTS change_request_files (
    id INT AUTO_INCREMENT PRIMARY KEY,
    change_request_id VARCHAR(50) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (change_request_id) REFERENCES change_requests(id) ON DELETE CASCADE,
    INDEX idx_change_request_id (change_request_id),
    INDEX idx_file_path (file_path(255)),
    UNIQUE KEY unique_file_per_request (change_request_id, file_path(255))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: approvals (supports double approval)
-- =====================================================
CREATE TABLE IF NOT EXISTS approvals (
    id VARCHAR(50) PRIMARY KEY,
    change_request_id VARCHAR(50) NOT NULL,
    reviewer_id VARCHAR(50) NOT NULL,
    reviewer_level TINYINT NOT NULL,
    action ENUM('Approved', 'Rejected') NOT NULL,
    comment TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (change_request_id) REFERENCES change_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_change_request_id (change_request_id),
    INDEX idx_reviewer_id (reviewer_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at),
    INDEX idx_reviewer_level (reviewer_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: merge_status
-- =====================================================
CREATE TABLE IF NOT EXISTS merge_status (
    id INT AUTO_INCREMENT PRIMARY KEY,
    change_request_id VARCHAR(50) NOT NULL UNIQUE,
    merged_by VARCHAR(50),
    merge_hash VARCHAR(40),
    merged_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (change_request_id) REFERENCES change_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (merged_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_change_request_id (change_request_id),
    INDEX idx_merged_at (merged_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: audit_logs
-- =====================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(50),
    action VARCHAR(100) NOT NULL,
    resource_type ENUM('user', 'commit', 'change_request', 'approval', 'merge') NOT NULL,
    resource_id VARCHAR(50) NOT NULL,
    details JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_resource_type (resource_type),
    INDEX idx_resource_id (resource_id),
    INDEX idx_created_at (created_at),
    INDEX idx_resource_lookup (resource_type, resource_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: activity_feed
-- =====================================================
CREATE TABLE IF NOT EXISTS activity_feed (
    id VARCHAR(50) PRIMARY KEY,
    type ENUM('submitted', 'approved', 'rejected', 'senior_approved') NOT NULL,
    author VARCHAR(100) NOT NULL,
    change_request_id VARCHAR(50) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (change_request_id) REFERENCES change_requests(id) ON DELETE CASCADE,
    INDEX idx_type (type),
    INDEX idx_change_request_id (change_request_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Views for common queries
-- =====================================================

CREATE OR REPLACE VIEW pending_requests_view AS
SELECT 
    cr.id,
    cr.commit_id,
    cr.author_id,
    u.username AS author,
    u.full_name AS author_full_name,
    u.manager_id,
    u.senior_manager_id,
    c.commit_hash,
    c.commit_message,
    c.branch,
    c.files_changed,
    cr.risk_level,
    cr.status,
    cr.requires_senior_approval,
    cr.submitted_at,
    TIMESTAMPDIFF(HOUR, cr.submitted_at, NOW()) AS hours_pending
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id
INNER JOIN commits c ON cr.commit_id = c.id
WHERE cr.status IN ('Pending', 'Awaiting Senior Approval')
ORDER BY cr.submitted_at DESC;

CREATE OR REPLACE VIEW change_request_details_view AS
SELECT 
    cr.id AS request_id,
    cr.commit_id,
    cr.author_id,
    u.username AS author,
    u.full_name AS author_full_name,
    u.level AS author_level,
    u.manager_id,
    u.senior_manager_id,
    c.commit_hash,
    c.commit_message,
    c.branch,
    c.files_changed,
    cr.risk_level,
    cr.status,
    cr.requires_senior_approval,
    cr.submitted_at,
    cr.updated_at,
    a.id AS approval_id,
    a.reviewer_id,
    a.reviewer_level,
    reviewer.username AS reviewer,
    reviewer.full_name AS reviewer_full_name,
    a.action,
    a.comment AS approval_comment,
    a.created_at AS approval_date
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id
INNER JOIN commits c ON cr.commit_id = c.id
LEFT JOIN approvals a ON cr.id = a.change_request_id
LEFT JOIN users reviewer ON a.reviewer_id = reviewer.id
ORDER BY cr.submitted_at DESC, a.created_at DESC;

CREATE OR REPLACE VIEW team_hierarchy_view AS
SELECT 
    sm.id AS senior_manager_id,
    sm.username AS senior_manager_username,
    sm.full_name AS senior_manager_name,
    m.id AS manager_id,
    m.username AS manager_username,
    m.full_name AS manager_name,
    m.team_id,
    m.developer_count,
    d.id AS developer_id,
    d.username AS developer_username,
    d.full_name AS developer_name
FROM users sm
LEFT JOIN users m ON m.senior_manager_id = sm.id AND m.level = 2
LEFT JOIN users d ON d.manager_id = m.id AND d.level = 1
WHERE sm.level = 3
ORDER BY sm.id, m.id, d.id;
