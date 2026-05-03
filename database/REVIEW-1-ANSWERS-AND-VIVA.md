# Review 1 Answers and Viva Preparation

## Chunk 1: Problem Understanding, Entities, Relationships, ER Correctness, Attributes, Cardinality

### Problem Understanding
Ratify is a database-first approval system that governs how code changes move from commit to merge. The core business flow is: a developer creates a commit, that commit generates a change request (CR), managers review and approve or reject the CR, and the system records audit and activity data for traceability. The database must enforce accountability, risk tracking, and approval history while supporting analytics and operational queries. The system is not a Git hosting service; Git remains the source of code history, while Ratify is the source of approval state and compliance history. This leads to a schema that emphasizes relationships between users, commits, change requests, approvals, and audit/activity lohgs, plus a weak entity for file lists per change request.

### Identification of Entities
Core entities are:
- `users` (supertype) with ISA specialization into `developer`, `manager`, and `senior_manager` roles. The specialization is stored via a discriminator (`level`) in the relational model.
- `commits` representing version control changes authored by a user.
- `change_requests` representing formal approval objects generated from commits.
- `approvals` representing review actions on change requests by managers.
- `change_request_files` representing the set of files modified by a change request (modeled as a weak entity dependent on `change_requests`).

Supporting entities for traceability and operational visibility:
- `audit_logs` capturing system actions by users.
- `activity_feed` capturing timeline events like submission/approval.
- `merge_status` capturing merge metadata and linking to `change_requests` and user who merged.

### Identification of Relationships
Key relationships and their semantics:
- USERS CREATES COMMITS (1:N): A user can author many commits; each commit has exactly one author.
- COMMITS GENERATES CHANGE_REQUESTS (1:1): Each commit yields one change request; each change request originates from one commit. Total participation on change_requests side (no CR without a commit).
- CHANGE_REQUESTS RECEIVES APPROVALS (1:N): A change request can have multiple approvals; each approval is tied to exactly one change request.
- USERS REVIEWS APPROVALS (1:N): A manager can author multiple approvals; each approval has one reviewer.
- CHANGE_REQUESTS HAS_FILES CHANGE_REQUEST_FILES (1:N, identifying): A change request can list multiple files; each file row depends on its parent CR.
- USERS LOGS AUDIT_LOGS (1:N): A user can generate many audit entries; an audit row is tied to at most one user (nullable if user deleted).
- USERS TRIGGERS ACTIVITY_FEED (1:N): Activity entries are authored by a user and linked to a change request when applicable.
- CHANGE_REQUESTS HAS MERGE_STATUS (1:1 optional): A change request has at most one merge status row; merge status references who merged.

### Correctness of ER Diagram
Both diagrams capture the same conceptual model: a main approval pipeline centered on `change_requests` generated from `commits`, reviewed via `approvals`, and linked to files through a weak entity `change_request_files`. The ISA specialization of `users` into developer/manager/senior manager is correctly represented as a disjoint specialization (single `users` supertype with role discriminator). The weak entity is correctly shown with identifying relationship and partial key. The 1:1 relationship between `commits` and `change_requests` is appropriate because each approval process is tied to a single commit in this system. Audit and activity entities are independent logging structures with simple 1:N relationships to users and to change requests, which is consistent with operational logging needs.

### Attributes and Cardinalities (Highlights)
- `users`: `id` (PK), `username` (UK), `email`, `full_name`, `level` (discriminator), `manager_id` (self-FK), `developer_count` (derived), `active`.
- `commits`: `id` (PK), `author_id` (FK -> users), `commit_hash`, `message`, `branch`, `files_changed`, `additions_deletions`.
- `change_requests`: `id` (PK), `commit_id` (FK -> commits), `author_id` (FK -> users), `risk_level`, `status`, `requires_senior_approval`, `submitted_at`, `files_changed`.
- `approvals`: `id` (PK), `change_request_id` (FK -> change_requests), `reviewer_id` (FK -> users), `reviewer_level`, `action`, `comment`.
- `change_request_files` (weak): `id` (PK), `change_request_id` (FK -> change_requests), `file_path`, with composite unique key (change_request_id, file_path) to enforce identifying semantics.
- `audit_logs`: `id` (PK), `user_id` (FK -> users, SET NULL), `action`, `resource_type`, `resource_id`, `details`, `ip_address`.
- `activity_feed`: `id` (PK), `type`, `author`, `change_request_id` (FK -> change_requests), `created_at`.
- `merge_status`: `id` (PK), `change_request_id` (UK + FK -> change_requests), `merged_by` (FK -> users), `merge_hash`, `merged_at`.

Cardinality summary:
- USERS 1:N COMMITS
- COMMITS 1:1 CHANGE_REQUESTS
- CHANGE_REQUESTS 1:N APPROVALS
- USERS 1:N APPROVALS
- CHANGE_REQUESTS 1:N CHANGE_REQUEST_FILES (identifying)
- USERS 1:N AUDIT_LOGS
- USERS 1:N ACTIVITY_FEED
- CHANGE_REQUESTS 1:1 MERGE_STATUS (optional on CR side)

---

Next chunk will cover ER-to-relational mapping, schema design decisions, keys, and SQL table creation details.

## Chunk 2: ER-to-Relational Mapping, Schema Design, Keys, Table Creation

### ER-to-Relational Mapping (Rules Applied)
1. Strong Entity Mapping: Each strong entity becomes a table with its attributes and primary key. Examples: `users`, `commits`, `change_requests`, `approvals`.
2. 1:N Relationship Mapping: Add the primary key of the 1-side as a foreign key in the N-side table. Example: `commits.author_id` references `users.id`.
3. 1:1 Relationship Mapping: Place the foreign key on the total participation side to avoid NULLs and enforce existence. Example: `change_requests.commit_id` references `commits.id` with `NOT NULL`.
4. Weak Entity Mapping: Create a table for the weak entity including its partial key plus the parent’s primary key as a foreign key. Use a composite unique constraint to enforce identifying semantics. Example: `change_request_files(change_request_id, file_path)` unique.
5. Multivalued Attributes: If any existed, they would be split into separate tables; in this model, multivalued data is normalized via `change_request_files` and `activity_feed` rather than arrays.
6. ISA Specialization Mapping: Single-table inheritance for `users` using a discriminator `level` (1=Developer, 2=Manager, 3=Senior Manager). This avoids join overhead and preserves hierarchy with self-referencing `manager_id` and `senior_manager_id`.

### Schema Design Justification
- Single-table ISA for `users` is justified by frequent role-based filtering and minimal subclass-only attributes; a discriminator column is more efficient for reads and avoids three separate role tables.
- `change_requests` is the workflow hub, so constraints are centralized there (risk level, status, submission timestamps). This matches approval lifecycle semantics.
- `approvals` is a history table; it is modeled as 1:N from `change_requests` to allow multiple review actions and auditability.
- `change_request_files` is a weak entity because file entries do not exist independently of a change request; composite unique key ensures no duplicate file paths per CR.
- Logging is separated into `audit_logs` (system actions, security) and `activity_feed` (timeline UX). This separation improves performance and clarity for different query patterns.
- `merge_status` is 0 or 1 per change request; enforced by unique constraint on `change_request_id`.

### Keys and Constraints (Representative)
- Primary Keys (PK):
	- `users.id`, `commits.id`, `change_requests.id`, `approvals.id`, `change_request_files.id`, `audit_logs.id`, `activity_feed.id`, `merge_status.id`.
- Foreign Keys (FK):
	- `commits.author_id` -> `users.id` (ON DELETE CASCADE).
	- `change_requests.commit_id` -> `commits.id` (ON DELETE CASCADE).
	- `change_requests.author_id` -> `users.id` (ON DELETE CASCADE).
	- `approvals.change_request_id` -> `change_requests.id` (ON DELETE CASCADE).
	- `approvals.reviewer_id` -> `users.id` (ON DELETE CASCADE).
	- `change_request_files.change_request_id` -> `change_requests.id` (ON DELETE CASCADE).
	- `merge_status.change_request_id` -> `change_requests.id` (UNIQUE + FK).
	- `merge_status.merged_by` -> `users.id` (no cascade to preserve merge audit if user deleted).
	- `audit_logs.user_id` -> `users.id` (ON DELETE SET NULL).
	- `activity_feed.change_request_id` -> `change_requests.id` (ON DELETE CASCADE).
- Unique Keys (UK):
	- `users.username` unique.
	- `commits.commit_hash` unique.
	- `change_request_files` composite unique (`change_request_id`, `file_path`).
	- `merge_status.change_request_id` unique (1:1).

### Table Creation (SQL Highlights)
The schema is implemented in `database/schema-hierarchical.sql` and uses InnoDB with explicit constraints. Key DDL patterns:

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
	active BOOLEAN DEFAULT TRUE,
	FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
	FOREIGN KEY (senior_manager_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
```

```sql
CREATE TABLE change_requests (
	id VARCHAR(50) PRIMARY KEY,
	commit_id INT NOT NULL,
	author_id VARCHAR(50) NOT NULL,
	risk_level ENUM('Low','Medium','High','Critical') NOT NULL,
	status ENUM('Pending','Approved','Rejected','Merged','Conflict') NOT NULL DEFAULT 'Pending',
	requires_senior_approval BOOLEAN DEFAULT FALSE,
	submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	files_changed INT DEFAULT 0,
	FOREIGN KEY (commit_id) REFERENCES commits(id) ON DELETE CASCADE,
	FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

```sql
CREATE TABLE change_request_files (
	id INT AUTO_INCREMENT PRIMARY KEY,
	change_request_id VARCHAR(50) NOT NULL,
	file_path VARCHAR(500) NOT NULL,
	UNIQUE (change_request_id, file_path),
	FOREIGN KEY (change_request_id) REFERENCES change_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

### Relational Schema Summary (Compact)
- USERS(id PK, username UK, email, full_name, level, manager_id FK, senior_manager_id FK, team_id, developer_count, active)
- COMMITS(id PK, commit_hash UK, author_id FK, commit_message, branch, files_changed, committed_at)
- CHANGE_REQUESTS(id PK, commit_id FK, author_id FK, risk_level, status, requires_senior_approval, submitted_at, files_changed)
- CHANGE_REQUEST_FILES(id PK, change_request_id FK, file_path, UK(change_request_id, file_path))
- APPROVALS(id PK, change_request_id FK, reviewer_id FK, reviewer_level, action, comment, created_at)
- MERGE_STATUS(id PK, change_request_id FK UK, merged_by FK, merge_hash, merged_at)
- AUDIT_LOGS(id PK, user_id FK, action, resource_type, resource_id, details, ip_address, created_at)
- ACTIVITY_FEED(id PK, type, author, change_request_id FK, created_at)

---

Next chunk will cover sample SQL queries, implementation knowledge, and viva questions (technical and occasional silly ones).

## Chunk 3: SQL Queries, Implementation Knowledge, Simple Queries

### Simple Queries (Core Evaluation Examples)
```sql
-- 1) List all pending change requests with author
SELECT cr.id, u.username, cr.risk_level, cr.submitted_at
FROM change_requests cr
JOIN users u ON cr.author_id = u.id
WHERE cr.status = 'Pending'
ORDER BY cr.submitted_at DESC;

-- 2) Count change requests by status
SELECT status, COUNT(*) AS total
FROM change_requests
GROUP BY status;

-- 3) Show approvals for a given change request
SELECT a.id, u.username AS reviewer, a.action, a.comment, a.created_at
FROM approvals a
JOIN users u ON a.reviewer_id = u.id
WHERE a.change_request_id = 'cr-001'
ORDER BY a.created_at ASC;

-- 4) Files attached to a change request
SELECT file_path
FROM change_request_files
WHERE change_request_id = 'cr-001'
ORDER BY file_path;

-- 5) Activity feed (last 10)
SELECT type, author, change_request_id, created_at
FROM activity_feed
ORDER BY created_at DESC
LIMIT 10;
```

### Slightly Advanced Queries (Join + Aggregation)
```sql
-- 6) Approval rates per manager
SELECT u.username AS manager,
	   SUM(a.action = 'Approved') AS approved,
	   SUM(a.action = 'Rejected') AS rejected
FROM approvals a
JOIN users u ON a.reviewer_id = u.id
GROUP BY u.username;

-- 7) Average time to approval (hours)
SELECT AVG(TIMESTAMPDIFF(HOUR, cr.submitted_at, a.created_at)) AS avg_hours
FROM change_requests cr
JOIN approvals a ON a.change_request_id = cr.id
WHERE a.action = 'Approved';

-- 8) High-risk pending requests
SELECT cr.id, u.username, cr.risk_level, cr.submitted_at
FROM change_requests cr
JOIN users u ON cr.author_id = u.id
WHERE cr.status = 'Pending' AND cr.risk_level IN ('High', 'Critical')
ORDER BY cr.submitted_at ASC;
```

### Implementation Knowledge (How the DB is Used)
- The application uses a MySQL connection pool and parameterized queries to avoid injection.
- The CLI inserts a commit row, then a change request row, then the file list rows in `change_request_files`.
- Approval actions insert into `approvals`, update `change_requests.status`, and add a `activity_feed` entry.
- Audit trails are written into `audit_logs` when authentication or state changes occur.
- `merge_status` is updated when a CR is merged; the unique constraint enforces one merge record per CR.

### Why This Implementation Is Correct
- Each table has a stable primary key; relationships are enforced with foreign keys.
- Deletion rules preserve integrity: tightly coupled entities use CASCADE, loosely coupled logs use SET NULL.
- The schema is normalized (3NF) while allowing justified denormalization for performance or auditability.

---

## Chunk 4: Conceptual Clarity, Justification, Viva Questions (Technical + Silly)

### Conceptual Clarity and Design Justification
- The ER model is driven by the approval workflow: a commit must generate a change request before approval, ensuring total participation.
- The `approvals` table is intentionally separate because approvals are events, not attributes of a CR. This supports multi-stage approval and audit history.
- The weak entity `change_request_files` enforces dependency: file lists have no meaning without a parent CR.
- The ISA hierarchy in `users` is modeled using a discriminator to reduce joins and simplify authentication and access control.
- The choice of `audit_logs` and `activity_feed` as separate tables supports both security auditing and UI timeline needs without mixing responsibilities.

### Viva Questions (Technical)
1. Why did you choose a 1:1 relationship between `commits` and `change_requests`?
2. What would change in the schema if one commit could generate multiple change requests?
3. Why is `change_request_files` a weak entity and not a strong entity?
4. Explain the purpose of the composite unique key in `change_request_files`.
5. How does total participation apply to the `GENERATES` relationship?
6. What normalization level is achieved and why?
7. Explain why `users` is modeled with ISA specialization and how you mapped it.
8. What is the effect of `ON DELETE CASCADE` in your schema? Give an example.
9. Why is `audit_logs.user_id` set to `ON DELETE SET NULL` instead of CASCADE?
10. How do you prevent duplicate approvals for the same change request?
11. What indexes would you add to speed up manager dashboards?
12. Explain how you ensure referential integrity for approvals.
13. How would you track SLA violations in this model?
14. Why is `merge_status.change_request_id` unique?
15. If a manager is deleted, what happens to their approvals?
16. How does the database support a hierarchy of managers?
17. What is the difference between `activity_feed` and `audit_logs`?
18. Show a query to find all CRs approved by a given manager.
19. How would you model multi-stage approvals (e.g., manager + senior manager)?
20. What is the impact of using a single table for ISA on write/update logic?

### Viva Questions (Silly but Technical)
1. If a developer spills coffee and deletes a commit, which table gets sad first?
2. If approvals could talk, which table stores their gossip?
3. If a change request had a passport, what would be its primary key?
4. Why is `change_request_files` the "dependent child" in this schema?
5. If a manager goes on leave, what SQL change prevents chaos?
6. If your schema were a family, who is the parent of `approvals`?
7. Which constraint would you blame if a duplicate file path sneaks in?
8. If someone tries to approve a CR that does not exist, which rule stops them?
9. If time could be indexed, which column would you index first?
10. If the database throws a tantrum, which log table tells the story?

---

## Final Summary (Quick Answer for Viva)
- Problem solved: enforce approval workflows on code changes with strict accountability.
- Core entities: users, commits, change_requests, approvals, change_request_files.
- Key constraints: PK/FK/UK with CASCADE or SET NULL where appropriate.
- Schema is normalized (3NF) with justified denormalization for performance.
- SQL supports operational dashboards, auditing, and developer-manager workflows.

---

## Rubric Alignment Questions (Based on Review 1 Criteria)

### ER Model (5) - Problem Understanding, Entities, Relationships, ER Correctness, Attributes, Cardinality
1. State the real-world problem Ratify solves in one minute and list the core constraints the database must enforce.
2. Enumerate all entities and explain why each is necessary (not redundant).
3. Justify each relationship and its cardinality (1:1, 1:N, total participation).
4. Explain why `change_request_files` is modeled as a weak entity and how the identifying relationship is represented.
5. Show how ISA specialization is represented in the ER model and how it appears in the table design.
6. Identify all key, derived, and multivalued attributes shown in the ER diagram and explain their modeling choices.

### Mapping ER Model to Tables (5) - ER-to-Relational, Schema Design, Keys, Table Creation, SQL Correctness
1. Map each strong entity into a table and list its primary key.
2. Map each relationship into foreign keys and specify ON DELETE actions.
3. Demonstrate how the 1:1 relationship between `commits` and `change_requests` is mapped and enforced.
4. Explain the use of composite unique key in `change_request_files` and how it enforces identifying semantics.
5. Show the exact CREATE TABLE statements (or excerpts) that prove your design is correct.
6. Explain your indexing strategy and which queries each index accelerates.

### Viva (5) - Conceptual Clarity, Design Justification, Implementation Knowledge
1. Defend the choice of 3NF and point out any justified denormalization.
2. Explain how the CLI and API write operations interact with the schema.
3. Prove that referential integrity is preserved under deletes and updates.
4. Demonstrate how the schema supports auditability and compliance.
5. Explain how your schema could scale to multiple teams and senior managers.
