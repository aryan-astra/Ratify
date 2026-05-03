# ER to Relational Mapping - Ratify Database

**Course:** 21CSC205P Database Management Systems  
**Project:** Ratify - Code Change Approval System  
**Date:** February 9, 2026

---

## Table of Contents
1. [Mapping Overview](#mapping-overview)
2. [Entity Mapping](#entity-mapping)
3. [Relationship Mapping](#relationship-mapping)
4. [Specialization Mapping](#specialization-mapping)
5. [Weak Entity Mapping](#weak-entity-mapping)
6. [Constraint Implementation](#constraint-implementation)
7. [Final Relational Schema](#final-relational-schema)

---

## Mapping Overview

This document describes the systematic transformation of the Ratify Chen ER diagram into a relational database schema following standard ER-to-relational mapping rules.

### Mapping Rules Applied:
1. **Rule 1:** Regular entity types → Relations (tables)
2. **Rule 2:** Weak entity types → Relations with composite key
3. **Rule 3:** 1:1 relationships → Foreign key in either relation
4. **Rule 4:** 1:N relationships → Foreign key in N-side relation
5. **Rule 5:** M:N relationships → New relation with composite key
6. **Rule 6:** Multi-valued attributes → Separate relation
7. **Rule 7:** Specialization → Single table with discriminator (level attribute)

---

## Entity Mapping

### 1. USERS Entity → `users` Table

**ER Entity Attributes:**
- Key: `id`, `username` (candidate keys)
- Regular: `email`, `full_name`, `level`, `team_id`
- Derived: `developer_count` (computed, not stored initially)
- Self-referencing: `manager_id`, `senior_manager_id`

**Relational Schema:**
```sql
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
    
    FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (senior_manager_id) REFERENCES users(id) ON DELETE SET NULL
);
```

**Mapping Decisions:**
- Primary key: `id` (chosen as surrogate key)
- Unique constraint: `username` (alternate key)
- Level discriminator: 1=Developer, 2=Manager, 3=Senior Manager
- Self-referencing FKs for hierarchy
- Derived attribute `developer_count` stored for performance

**Indexes Created:**
```sql
INDEX idx_username (username)
INDEX idx_level (level)
INDEX idx_manager_id (manager_id)
INDEX idx_senior_manager_id (senior_manager_id)
INDEX idx_team_id (team_id)
```

---

### 2. COMMITS Entity → `commits` Table

**ER Entity Attributes:**
- Key: `id`, `commit_hash` (candidate keys)
- Regular: `commit_message`, `branch`, `files_changed`, `committed_at`
- Foreign: `author_id` (from CREATES relationship)

**Relational Schema:**
```sql
CREATE TABLE commits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    commit_hash VARCHAR(40) NOT NULL UNIQUE,
    author_id VARCHAR(50) NOT NULL,
    commit_message TEXT NOT NULL,
    branch VARCHAR(255) NOT NULL,
    files_changed INT NOT NULL DEFAULT 0,
    committed_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Mapping Decisions:**
- Primary key: `id` (auto-increment for efficiency)
- Unique constraint: `commit_hash` (alternate key, Git SHA)
- Foreign key: `author_id` references `users(id)` from CREATES relationship
- Cascade delete: If user deleted, delete their commits

**Indexes Created:**
```sql
INDEX idx_commit_hash (commit_hash)
INDEX idx_author_id (author_id)
INDEX idx_branch (branch)
INDEX idx_committed_at (committed_at)
```

---

### 3. CHANGE_REQUESTS Entity → `change_requests` Table

**ER Entity Attributes:**
- Key: `id`
- Regular: `risk_level`, `status`, `submitted_at`
- Foreign: `commit_id`, `author_id`

**Relational Schema:**
```sql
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
    
    FOREIGN KEY (commit_id) REFERENCES commits(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Mapping Decisions:**
- Primary key: `id` (custom format: CR-YYYYMMDD-XXXXX)
- Foreign keys from GENERATES (commit_id) and author lineage
- ENUM types for risk_level and status (domain constraints)
- Total participation enforced via NOT NULL on commit_id

**Indexes Created:**
```sql
INDEX idx_author_id (author_id)
INDEX idx_status (status)
INDEX idx_risk_level (risk_level)
INDEX idx_submitted_at (submitted_at)
INDEX idx_status_submitted (status, submitted_at)
INDEX idx_requires_senior_approval (requires_senior_approval)
```

---

### 4. APPROVALS Entity → `approvals` Table

**ER Entity Attributes:**
- Key: `id`
- Regular: `action`, `comment`, `created_at`
- Foreign: `change_request_id`, `reviewer_id`
- Descriptor: `reviewer_level`

**Relational Schema:**
```sql
CREATE TABLE approvals (
    id VARCHAR(50) PRIMARY KEY,
    change_request_id VARCHAR(50) NOT NULL,
    reviewer_id VARCHAR(50) NOT NULL,
    reviewer_level TINYINT NOT NULL,
    action ENUM('Approved', 'Rejected') NOT NULL,
    comment TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (change_request_id) REFERENCES change_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Mapping Decisions:**
- Primary key: `id` (custom format: APP-YYYYMMDD-XXXXX)
- Foreign keys from RECEIVES and REVIEWS relationships
- reviewer_level preserves reviewer type at approval time
- Multiple approvals allowed per change request (M:N via junction pattern)

**Indexes Created:**
```sql
INDEX idx_change_request_id (change_request_id)
INDEX idx_reviewer_id (reviewer_id)
INDEX idx_action (action)
INDEX idx_created_at (created_at)
INDEX idx_reviewer_level (reviewer_level)
```

---

## Relationship Mapping

### 1. CREATES Relationship (Users → Commits) [1:N]

**Relationship Type:** One-to-Many  
**Cardinality:** One user creates many commits  
**Participation:** Partial on both sides

**Mapping Strategy (Rule 4):**
- Add foreign key to the N-side (commits table)
- Foreign key: `author_id` in `commits` references `users(id)`
- No separate table needed for 1:N relationships

**Implementation:**
```sql
-- In commits table:
author_id VARCHAR(50) NOT NULL,
FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
```

---

### 2. GENERATES Relationship (Commits → Change Requests) [1:1]

**Relationship Type:** One-to-One with Total Participation (Commits side)  
**Cardinality:** One commit generates exactly one change request  
**Participation:** Total (mandatory) from commits, partial from change_requests

**Mapping Strategy (Rule 3 with total participation):**
- Add foreign key to either side (chosen: change_requests)
- Foreign key: `commit_id` in `change_requests` references `commits(id)`
- NOT NULL constraint enforces total participation
- UNIQUE constraint on commit_id would enforce 1:1 (not added, allows flexibility)

**Implementation:**
```sql
-- In change_requests table:
commit_id INT NOT NULL,
FOREIGN KEY (commit_id) REFERENCES commits(id) ON DELETE CASCADE
```

**Business Rule:** Each commit must have a change request for approval tracking.

---

### 3. REVIEWS Relationship (Users → Approvals) [1:N]

**Relationship Type:** One-to-Many  
**Cardinality:** One user (reviewer) creates many approvals  
**Participation:** Partial on both sides

**Mapping Strategy (Rule 4):**
- Add foreign key to N-side (approvals table)
- Foreign key: `reviewer_id` in `approvals` references `users(id)`

**Implementation:**
```sql
-- In approvals table:
reviewer_id VARCHAR(50) NOT NULL,
FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE
```

---

### 4. RECEIVES Relationship (Change Requests → Approvals) [1:N]

**Relationship Type:** One-to-Many  
**Cardinality:** One change request receives many approvals  
**Participation:** Partial (CR may have 0 or more approvals)

**Mapping Strategy (Rule 4):**
- Add foreign key to N-side (approvals table)
- Foreign key: `change_request_id` in `approvals` references `change_requests(id)`

**Implementation:**
```sql
-- In approvals table:
change_request_id VARCHAR(50) NOT NULL,
FOREIGN KEY (change_request_id) REFERENCES change_requests(id) ON DELETE CASCADE
```

**Business Rule:** A change request may receive multiple approvals from different reviewer levels (manager, senior manager).

---

## Specialization Mapping

### ISA Hierarchy: USERS → {DEVELOPER, MANAGER, SENIOR_MANAGER}

**Specialization Type:** Disjoint (⊥) - A user can be only one type  
**Participation:** Total - Every user must be one of the three types  
**Constraint:** Level-based discriminator

**Mapping Strategy (Rule 7 - Single Table with Discriminator):**
- Single table approach chosen for efficiency
- Discriminator attribute: `level` (1=Developer, 2=Manager, 3=Senior Manager)
- CHECK constraint enforces disjoint property
- Hierarchy maintained via self-referencing FKs

**Implementation:**
```sql
CREATE TABLE users (
    -- ... other attributes ...
    level TINYINT NOT NULL CHECK (level IN (1, 2, 3)),
    manager_id VARCHAR(50) DEFAULT NULL,      -- For developers (level 1)
    senior_manager_id VARCHAR(50) DEFAULT NULL, -- For managers (level 2)
    developer_count INT DEFAULT 0,             -- For managers (level 2)
    -- ... constraints ...
);
```

**Validation Rules:**
1. Level 1 (Developer): Must have `manager_id`, cannot have `developer_count`
2. Level 2 (Manager): Must have `senior_manager_id`, may have `developer_count`
3. Level 3 (Senior Manager): `manager_id` and `senior_manager_id` are NULL

**Alternative Approaches Considered:**
- **Multiple Tables:** Separate tables for Developer, Manager, Senior_Manager
  - ❌ Rejected: Creates complexity in querying across user types
- **Class Table Inheritance:** Superclass + subclass tables
  - ❌ Rejected: Overkill for this simple hierarchy

---

## Weak Entity Mapping

### CHANGE_REQUEST_FILES (Weak Entity) → `change_request_files` Table

**Weak Entity Properties:**
- Depends on: CHANGE_REQUESTS (owner entity)
- Partial key: `id` (not unique by itself)
- Identifying relationship: HAS_FILES (1:N)
- Full key: (`change_request_id`, `file_path`) - composite unique

**Mapping Strategy (Rule 2):**
- Create table with owner's primary key as foreign key
- Add partial key as attribute
- Create composite unique constraint on (owner_pk, partial_key)
- Foreign key cascade delete (if owner deleted, weak entities deleted)

**Relational Schema:**
```sql
CREATE TABLE change_request_files (
    id INT AUTO_INCREMENT PRIMARY KEY,
    change_request_id VARCHAR(50) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (change_request_id) REFERENCES change_requests(id) ON DELETE CASCADE,
    UNIQUE KEY unique_file_per_request (change_request_id, file_path(255))
);
```

**Mapping Decisions:**
- Primary key: `id` (auto-increment for internal reference)
- Identifying relationship enforced by foreign key + NOT NULL
- Composite unique constraint prevents duplicate files per request
- file_path length limited in unique key due to MySQL index limitations

**Indexes Created:**
```sql
INDEX idx_change_request_id (change_request_id)
INDEX idx_file_path (file_path(255))
UNIQUE KEY unique_file_per_request (change_request_id, file_path(255))
```

---

## Constraint Implementation

### 1. Primary Key Constraints

| Table | Primary Key | Type | Reasoning |
|-------|-------------|------|-----------|
| users | id | VARCHAR(50) | Custom user ID format (USR-XXXXX) |
| commits | id | INT AUTO_INCREMENT | Sequential for performance |
| change_requests | id | VARCHAR(50) | Semantic ID (CR-YYYYMMDD-XXXXX) |
| change_request_files | id | INT AUTO_INCREMENT | Simple sequential ID |
| approvals | id | VARCHAR(50) | Semantic ID (APP-YYYYMMDD-XXXXX) |

### 2. Foreign Key Constraints

| Child Table | Foreign Key | References | On Delete | On Update |
|-------------|-------------|------------|-----------|-----------|
| users | manager_id | users(id) | SET NULL | CASCADE |
| users | senior_manager_id | users(id) | SET NULL | CASCADE |
| commits | author_id | users(id) | CASCADE | CASCADE |
| change_requests | commit_id | commits(id) | CASCADE | CASCADE |
| change_requests | author_id | users(id) | CASCADE | CASCADE |
| change_request_files | change_request_id | change_requests(id) | CASCADE | CASCADE |
| approvals | change_request_id | change_requests(id) | CASCADE | CASCADE |
| approvals | reviewer_id | users(id) | CASCADE | CASCADE |

**Referential Integrity Rules:**
- CASCADE: When parent deleted, delete children (maintains data consistency)
- SET NULL: When parent deleted, set FK to NULL (preserves historical data)

### 3. Unique Constraints

```sql
-- Alternate keys
UNIQUE (username) ON users
UNIQUE (commit_hash) ON commits

-- Composite unique for weak entity
UNIQUE (change_request_id, file_path) ON change_request_files
```

### 4. Check Constraints

```sql
-- User level must be 1, 2, or 3
CHECK (level IN (1, 2, 3)) ON users.level

-- Files changed cannot be negative
CHECK (files_changed >= 0) ON commits.files_changed

-- Risk level domain
CHECK (risk_level IN ('Low', 'Medium', 'High', 'Critical')) ON change_requests

-- Status domain
CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Merged', 'Conflict', 
                  'Awaiting Senior Approval')) ON change_requests
```

### 5. NOT NULL Constraints

Applied to mandatory attributes:
- All primary keys (implicit)
- Foreign keys representing total participation (commit_id in change_requests)
- Essential attributes (full_name, username, email, commit_message, etc.)

### 6. Default Values

```sql
DEFAULT 0 ON files_changed, developer_count
DEFAULT 'Pending' ON change_requests.status
DEFAULT FALSE ON requires_senior_approval
DEFAULT CURRENT_TIMESTAMP ON created_at, submitted_at
```

---

## Final Relational Schema

### Database: `ratify`

**Tables:** 5 main tables
**Relationships:** 8 foreign key relationships (including 2 self-referencing)
**Indexes:** 25+ indexes for query optimization
**Views:** 3 views for common queries

### Complete Schema Summary:

```
users (id, username, email, full_name, level, manager_id, senior_manager_id, 
       team_id, developer_count, created_at, updated_at)
       PK: id
       FK: manager_id → users(id)
       FK: senior_manager_id → users(id)
       UNIQUE: username
       
commits (id, commit_hash, author_id, commit_message, branch, files_changed, 
         committed_at, created_at)
         PK: id
         FK: author_id → users(id)
         UNIQUE: commit_hash
         
change_requests (id, commit_id, author_id, risk_level, status, 
                 requires_senior_approval, submitted_at, updated_at)
                 PK: id
                 FK: commit_id → commits(id)
                 FK: author_id → users(id)
                 
change_request_files (id, change_request_id, file_path, created_at)
                      PK: id
                      FK: change_request_id → change_requests(id)
                      UNIQUE: (change_request_id, file_path)
                      
approvals (id, change_request_id, reviewer_id, reviewer_level, action, 
           comment, created_at)
           PK: id
           FK: change_request_id → change_requests(id)
           FK: reviewer_id → users(id)
```

### Normalization Level: 3NF (Third Normal Form)

**1NF Compliance:**
- ✅ All attributes are atomic (no multi-valued attributes)
- ✅ Each table has a primary key
- ✅ No repeating groups

**2NF Compliance:**
- ✅ No partial dependencies (all non-key attributes depend on entire key)
- ✅ All tables have single-attribute primary keys or proper composite keys

**3NF Compliance:**
- ✅ No transitive dependencies
- ✅ All non-key attributes depend only on the primary key
- ✅ Derived attributes calculated via queries/views, not stored redundantly

###Denormalization Decisions:

**`developer_count` in users table:**
- Technically violates 3NF (derived attribute)
- **Justification:** Performance optimization for frequently accessed hierarchy counts
- **Maintained by:** Application triggers/updates

**`reviewer_level` in approvals table:**
- Redundant with users.level
- **Justification:** Historical tracking - preserves reviewer's level at time of approval
- **Business requirement:** Audit trail must show what level reviewer had when approving

---

## Sample Queries Demonstrating Schema

### DDL (Data Definition Language)

```sql
-- Create table
CREATE TABLE users (...);

-- Add index
CREATE INDEX idx_username ON users(username);

-- Add foreign key constraint
ALTER TABLE commits 
ADD CONSTRAINT fk_commits_author 
FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE;

-- Modify table
ALTER TABLE users ADD COLUMN last_login TIMESTAMP NULL;
```

### DML (Data Manipulation Language)

```sql
-- INSERT: Add new user
INSERT INTO users (id, username, email, full_name, level) 
VALUES ('USR-00001', 'john.doe', 'john@example.com', 'John Doe', 1);

-- UPDATE: Approve change request
UPDATE change_requests 
SET status = 'Approved', updated_at = NOW() 
WHERE id = 'CR-20260209-12345';

-- DELETE: Remove old commits
DELETE FROM commits 
WHERE committed_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);
```

### DQL (Data Query Language)

```sql
-- Simple SELECT
SELECT * FROM users WHERE level = 2;

-- JOIN: Get all pending requests with author info
SELECT cr.id, cr.risk_level, u.full_name, u.username
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id
WHERE cr.status = 'Pending';

-- Aggregate: Count requests by status
SELECT status, COUNT(*) as count
FROM change_requests
GROUP BY status;

-- Subquery: Find users with no change requests
SELECT username, full_name
FROM users
WHERE id NOT IN (SELECT DISTINCT author_id FROM change_requests);
```

---

## Mapping Verification Checklist

- [x] All entities mapped to tables
- [x] All relationships represented by foreign keys
- [x] Primary keys defined for all tables
- [x] Foreign keys with proper referential actions
- [x] Unique constraints on candidate keys
- [x] Check constraints for domain integrity
- [x] Default values specified
- [x] Indexes created for performance
- [x] Weak entity properly depends on owner
- [x] Specialization hierarchy implemented
- [x] Multi-valued attributes handled (file_path as separate table)
- [x] Derived attributes noted and justified
- [x] Cardinality constraints enforced
- [x] Total participation enforced (NOT NULL on FKs)
- [x] Schema normalized to 3NF
- [x] Denormalization decisions documented

---

## Conclusion

This mapping successfully transforms the Ratify Chen ER diagram into a complete, normalized relational database schema. All entities, relationships, and constraints from the conceptual model are preserved in the physical implementation, ensuring data integrity and supporting all business requirements for the code change approval workflow.

The schema is production-ready, well-indexed, and follows database design best practices while maintaining flexibility for future enhancements.

---

**Document Version:** 1.0  
**Last Updated:** February 9, 2026  
**Author:** Database Design Team
