-- =====================================================
-- Migration: Senior Manager Dashboard Enhancements
-- Adds fields for tracking review workflow and dates
-- =====================================================

USE ratify;

-- Add new columns to change_requests table (one at a time to handle existing columns)
SET @ddl = (SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS 
           WHERE TABLE_SCHEMA = 'ratify' 
           AND TABLE_NAME = 'change_requests' 
           AND COLUMN_NAME = 'due_date'),
    'SELECT "Column due_date already exists" AS Info',
    'ALTER TABLE change_requests ADD COLUMN due_date TIMESTAMP NULL AFTER submitted_at'
));
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = (SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS 
           WHERE TABLE_SCHEMA = 'ratify' 
           AND TABLE_NAME = 'change_requests' 
           AND COLUMN_NAME = 'manager_reviewed_by'),
    'SELECT "Column manager_reviewed_by already exists" AS Info',
    'ALTER TABLE change_requests ADD COLUMN manager_reviewed_by VARCHAR(50) NULL AFTER requires_senior_approval'
));
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = (SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS 
           WHERE TABLE_SCHEMA = 'ratify' 
           AND TABLE_NAME = 'change_requests' 
           AND COLUMN_NAME = 'manager_reviewed_at'),
    'SELECT "Column manager_reviewed_at already exists" AS Info',
    'ALTER TABLE change_requests ADD COLUMN manager_reviewed_at TIMESTAMP NULL AFTER manager_reviewed_by'
));
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = (SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS 
           WHERE TABLE_SCHEMA = 'ratify' 
           AND TABLE_NAME = 'change_requests' 
           AND COLUMN_NAME = 'manager_action'),
    'SELECT "Column manager_action already exists" AS Info',
    'ALTER TABLE change_requests ADD COLUMN manager_action ENUM(''Approved'', ''Rejected'', ''Pending'') DEFAULT ''Pending'' AFTER manager_reviewed_at'
));
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = (SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS 
           WHERE TABLE_SCHEMA = 'ratify' 
           AND TABLE_NAME = 'change_requests' 
           AND COLUMN_NAME = 'senior_manager_reviewed_by'),
    'SELECT "Column senior_manager_reviewed_by already exists" AS Info',
    'ALTER TABLE change_requests ADD COLUMN senior_manager_reviewed_by VARCHAR(50) NULL AFTER manager_action'
));
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = (SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS 
           WHERE TABLE_SCHEMA = 'ratify' 
           AND TABLE_NAME = 'change_requests' 
           AND COLUMN_NAME = 'senior_manager_reviewed_at'),
    'SELECT "Column senior_manager_reviewed_at already exists" AS Info',
    'ALTER TABLE change_requests ADD COLUMN senior_manager_reviewed_at TIMESTAMP NULL AFTER senior_manager_reviewed_by'
));
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Update existing records to calculate due dates based on risk level
-- Critical: 4 hours, High: 8 hours, Medium: 24 hours, Low: 48 hours
UPDATE change_requests
SET due_date = CASE
    WHEN risk_level = 'Critical' THEN DATE_ADD(submitted_at, INTERVAL 4 HOUR)
    WHEN risk_level = 'High' THEN DATE_ADD(submitted_at, INTERVAL 8 HOUR)
    WHEN risk_level = 'Medium' THEN DATE_ADD(submitted_at, INTERVAL 24 HOUR)
    WHEN risk_level = 'Low' THEN DATE_ADD(submitted_at, INTERVAL 48 HOUR)
    ELSE DATE_ADD(submitted_at, INTERVAL 24 HOUR)
END
WHERE due_date IS NULL;

-- Update manager_action based on approvals table
UPDATE change_requests cr
LEFT JOIN approvals a ON cr.id = a.change_request_id AND a.reviewer_level = 2
SET 
  cr.manager_reviewed_by = a.reviewer_id,
  cr.manager_reviewed_at = a.created_at,
  cr.manager_action = a.action
WHERE a.id IS NOT NULL AND cr.manager_reviewed_by IS NULL;

-- Update senior manager reviews based on approvals table
UPDATE change_requests cr
LEFT JOIN approvals a ON cr.id = a.change_request_id AND a.reviewer_level = 3
SET 
  cr.senior_manager_reviewed_by = a.reviewer_id,
  cr.senior_manager_reviewed_at = a.created_at
WHERE a.id IS NOT NULL AND cr.senior_manager_reviewed_by IS NULL;

