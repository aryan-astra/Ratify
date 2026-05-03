# Viva Preparation Guide - Ratify Database

**Course:** 21CSC205P Database Management Systems  
**Project:** Ratify - Code Change Approval System  
**Review:** Review 1 (ER Model + Mapping + Implementation)

---

## Purpose

This document prepares you for the viva voce examination (5 marks) focusing on:
- Conceptual clarity
- Justification of design decisions  
- Database implementation knowledge
- Response to technical questions

---

## Table of Contents

1. [Project Overview Questions](#1-project-overview-questions)
2. [ER Model Questions](#2-er-model-questions)
3. [Mapping & Schema Questions](#3-mapping--schema-questions)
4. [SQL Implementation Questions](#4-sql-implementation-questions)
5. [Advanced Concepts](#5-advanced-concepts)
6. [Design Justification](#6-design-justification)
7. [Common Viva Questions](#7-common-viva-questions)

---

## 1. Project Overview Questions

### Q1: What is Ratify and what problem does it solve?

**Answer:** Ratify is a hierarchical code change approval system that manages the workflow of code commits through a structured approval process. It solves the problem of ensuring code quality and proper authorization before merging changes into production by requiring developers to submit change requests that must be approved by managers or senior managers based on risk level.

### Q2: What are the main entities in your system?

**Answer:** The system has 5 main entities:
1. **USERS** - Represents developers, managers, and senior managers (with ISA specialization)
2. **COMMITS** - Represents Git commits made by developers
3. **CHANGE_REQUESTS** - Represents formal approval requests for commits
4. **APPROVALS** - Represents approval/rejection actions by reviewers
5. **CHANGE_REQUEST_FILES** - Weak entity representing files affected by each change request

### Q3: Explain the workflow of your system.

**Answer:**
1. Developer creates a commit in their branch
2. System generates a change request automatically for that commit
3. Change request is assigned a risk level (Low, Medium, High, Critical)
4. Manager reviews and approves/rejects based on risk level
5. High/Critical risk requests require senior manager approval
6. Once approved, code can be merged to main branch
7. All actions are logged in activity feed for audit

---

## 2. ER Model Questions

### Q4: Why did you use Chen notation instead of Crow's Foot or UML?

**Answer:** Chen notation was specifically required by the project rubric as it provides a clear academic representation of ER concepts with explicit notation for all types of attributes (key, derived, multi-valued), weak entities, identifying relationships, and specialization hierarchies. It's the classical notation taught in database theory courses.

### Q5: Explain the ISA hierarchy in your diagram.

**Answer:** USERS is the superclass with three disjoint specializations:
- **DEVELOPER (Level 1)** - Has manager_id attribute
- **MANAGER (Level 2)** - Has senior_manager_id and developer_count attributes  
- **SENIOR_MANAGER (Level 3)** - Top of hierarchy, no superior

The ⊥ symbol indicates disjoint constraint - a user can be only ONE type at a time (not both developer and manager simultaneously). This is enforced by the `level` discriminator attribute.

### Q6: What is a weak entity and where do you use it?

**Answer:** A weak entity is an entity that cannot exist independently without its owner entity. In our diagram, **CHANGE_REQUEST_FILES** is a weak entity (shown with double border) that depends on CHANGE_REQUESTS through the **HAS_FILES** identifying relationship (shown with double diamond).

**Why it's weak:** A file entry is meaningless without its associated change request. If a change request is deleted, all its files must be deleted too. The full key is composite: (change_request_id, file_path).

### Q7: Explain all types of attributes in your diagram.

**Answer:**
1. **Key attributes (underlined):** Uniquely identify entity instances
   - Examples: id, username, commit_hash
2. **Derived attributes (dashed border):** Computed from other data
   - Example: developer_count (counted from subordinates)
3. **Multi-valued attributes (thick border):** Can have multiple values
   - Example: file_path in CHANGE_REQUEST_FILES (multiple files per request)
4. **Partial key (dashed underline):** Part of composite key in weak entity
   - Example: file_path in CHANGE_REQUEST_FILES
5. **Regular attributes:** Standard single-valued attributes
   - Examples: email, full_name, commit_message

### Q8: What does the double line mean in your ER diagram?

**Answer:** Double line represents **total participation** (mandatory relationship). In our diagram, the COMMITS entity has total participation in the GENERATES relationship - every commit MUST generate exactly one change request. No commit can exist without a corresponding change request in our approval workflow.

### Q9: Explain the cardinality ratios in your relationships.

**Answer:**
- **CREATES (Users → Commits):** 1:N - One user creates many commits
- **GENERATES (Commits → Change Requests):** 1:1 with total participation - One commit generates exactly one change request
- **HAS_FILES (Change Requests → Files):** 1:N identifying - One change request has many files
- **REVIEWS (Users → Approvals):** 1:N - One reviewer creates many approvals
- **RECEIVES (Change Requests → Approvals):** 1:N - One change request receives many approvals

---

## 3. Mapping & Schema Questions

### Q10: How did you map the ISA hierarchy to tables?

**Answer:** I used the **single table approach** with a discriminator attribute (`level`). This creates one `users` table containing all user types with a `level` column (1=Developer, 2=Manager, 3=Senior Manager) to distinguish them.

**Advantages:**
- Simple queries across all user types
- Easy to change user levels
- No joins needed for basic user operations

**Disadvantage:** Some attributes may be NULL for certain user types (developer_count is NULL for developers).

**Alternatives considered:**
- Multiple tables (one per subclass) - rejected due to query complexity
- Class table inheritance - rejected as overkill for 3 simple specializations

### Q11: How did you map the weak entity CHANGE_REQUEST_FILES?

**Answer:** Applied **Rule 2** (weak entity mapping):
1. Created table `change_request_files` 
2. Included owner's primary key `change_request_id` as foreign key
3. Included partial key `file_path`
4. Created composite unique constraint: `(change_request_id, file_path)`
5. Added `ON DELETE CASCADE` - when change request deleted, files auto-delete

This ensures weak entity dependency is maintained in the relational schema.

### Q12: Why did you use VARCHAR(50) for IDs instead of INT AUTO_INCREMENT?

**Answer:** Different ID strategies for different needs:

**VARCHAR IDs (users, change_requests, approvals):**
- Semantic meaning: `USR-00001`, `CR-20260209-12345`, `APP-20260209-12345`
- Human-readable in logs and URLs
- Includes date information for auditing
- Easier debugging and support

**INT AUTO_INCREMENT (commits, files):**
- Simple sequential data
- No need for human readability
- Better performance for high-volume inserts
- Smaller storage (4 bytes vs 50 bytes)

### Q13: Explain your foreign key ON DELETE actions.

**Answer:**
- **CASCADE:** Delete children when parent deleted
  - `commits.author_id` → If user deleted, delete their commits (data cleanup)
  - `change_requests.commit_id` → If commit deleted, delete its change request
  - `approvals.change_request_id` → If CR deleted, delete its approvals
  
- **SET NULL:** Keep children, nullify reference
  - `users.manager_id` → If manager deleted, developer remains but manager_id becomes NULL (preserves employee data)

**Reasoning:** CASCADE for tightly coupled data (commit ↔ change request), SET NULL for loosely coupled hierarchies where we preserve historical records.

### Q14: Why did you add `reviewer_level` to approvals table when it's already in users table?

**Answer:** This is **denormalization for audit purposes**. The `reviewer_level` column captures the reviewer's level AT THE TIME of approval. 

**Business reason:** If a manager approves a request and later gets promoted to senior manager, the historical record should show they were a manager when they made that approval decision. This is critical for compliance and audit trails.

**Trade-off:** Violates 3NF but justified by business requirement for accurate historical tracking.

### Q15: What indexes did you create and why?

**Answer:** Created 25+ indexes on:
1. **Foreign keys:** Always indexed for JOIN performance (author_id, reviewer_id, commit_id)
2. **Search filters:** Columns used in WHERE clauses (status, risk_level, level)
3. **Sort columns:** Columns used in ORDER BY (submitted_at, committed_at)
4. **Composite indexes:** Common query combinations (status, submitted_at) for dashboard queries

**Example:** `idx_cr_status_submitted` on `(status, submitted_at)` optimizes the common query: "Show pending requests ordered by submission time."

---

## 4. SQL Implementation Questions

### Q16: Write a query to get all pending change requests for a specific manager.

**Answer:**
```sql
SELECT 
    cr.id,
    cr.risk_level,
    u.full_name as author,
    c.commit_message,
    cr.submitted_at
FROM change_requests cr
INNER JOIN users u ON cr.author_id = u.id
INNER JOIN commits c ON cr.commit_id = c.id
WHERE cr.status = 'Pending'
  AND u.manager_id = 'USR-00002'  -- specific manager ID
ORDER BY cr.submitted_at ASC;
```

### Q17: How do you calculate average approval time?

**Answer:**
```sql
SELECT 
    cr.risk_level,
    AVG(TIMESTAMPDIFF(HOUR, cr.submitted_at, a.created_at)) as avg_hours
FROM change_requests cr
INNER JOIN approvals a ON cr.id = a.change_request_id
WHERE a.action = 'Approved'
GROUP BY cr.risk_level;
```

Uses `TIMESTAMPDIFF` to calculate hours between submission and approval, grouped by risk level.

### Q18: Write a query to find users who have never submitted a change request.

**Answer:**
```sql
-- Method 1: NOT EXISTS (more efficient)
SELECT username, full_name
FROM users u
WHERE NOT EXISTS (
    SELECT 1 
    FROM change_requests cr 
    WHERE cr.author_id = u.id
);

-- Method 2: LEFT JOIN with NULL check
SELECT u.username, u.full_name
FROM users u
LEFT JOIN change_requests cr ON u.id = cr.author_id
WHERE cr.id IS NULL;
```

### Q19: How would you implement a trigger to auto-update developer_count?

**Answer:**
```sql
DELIMITER //

CREATE TRIGGER trg_update_developer_count
AFTER INSERT ON users
FOR EACH ROW
BEGIN
    IF NEW.level = 1 AND NEW.manager_id IS NOT NULL THEN
        UPDATE users 
        SET developer_count = developer_count + 1
        WHERE id = NEW.manager_id;
    END IF;
END//

DELIMITER ;
```

This trigger fires after a new developer is added and increments their manager's developer_count.

### Q20: Explain the difference between INNER JOIN and LEFT JOIN with an example.

**Answer:**
**INNER JOIN:** Returns only matching rows from both tables.
```sql
SELECT u.username, cr.id
FROM users u
INNER JOIN change_requests cr ON u.id = cr.author_id;
-- Result: Only users who have submitted change requests
```

**LEFT JOIN:** Returns all rows from left table, NULL for non-matching right table rows.
```sql
SELECT u.username, COUNT(cr.id) as cr_count
FROM users u
LEFT JOIN change_requests cr ON u.id = cr.author_id
GROUP BY u.username;
-- Result: All users with their CR counts (0 for users with no CRs)
```

---

## 5. Advanced Concepts

### Q21: What is a CTE and when would you use it?

**Answer:** CTE (Common Table Expression) is a temporary named result set using `WITH` clause. Used for:
1. Breaking complex queries into readable parts
2. Recursive queries (organizational hierarchy)
3. Avoiding repeated subqueries

**Example - Recursive hierarchy:**
```sql
WITH RECURSIVE hierarchy AS (
    SELECT id, username, level, 0 as depth
    FROM users WHERE level = 3
    UNION ALL
    SELECT u.id, u.username, u.level, h.depth + 1
    FROM users u
    JOIN hierarchy h ON u.manager_id = h.id OR u.senior_manager_id = h.id
)
SELECT * FROM hierarchy;
```

### Q22: Explain window functions with ROW_NUMBER() example.

**Answer:** Window functions perform calculations across a set of rows related to the current row without collapsing them like GROUP BY.

**Example - Number each user's change requests chronologically:**
```sql
SELECT 
    id,
    author_id,
    submitted_at,
ROW_NUMBER() OVER (
        PARTITION BY author_id 
        ORDER BY submitted_at
    ) as request_number
FROM change_requests;
```
This assigns 1, 2, 3... to each user's requests in chronological order.

### Q23: What is normalization and what normal form is your schema in?

**Answer:** Normalization is organizing data to reduce redundancy and improve integrity.

**Our schema is in 3NF:**
- **1NF:** All attributes atomic, has primary keys, no repeating groups ✅
- **2NF:** No partial dependencies (single-attribute PKs) ✅
- **3NF:** No transitive dependencies ✅

**Intentional denormalization:**
- `developer_count` in users (derived attribute for performance)
- `reviewer_level` in approvals (historical tracking for audit)

Both violations are justified by specific business requirements.

### Q24: Explain ACID properties with examples from your system.

**Answer:**
**A - Atomicity:** All-or-nothing transactions.
- Approving a change request must: (1) Insert approval record, (2) Update CR status, (3) Log activity - all succeed or all fail.

**C - Consistency:** Database moves from one valid state to another.
- Foreign keys prevent orphaned records (can't approve non-existent CR)
- CHECK constraints enforce valid risk levels and statuses

**I - Isolation:** Concurrent transactions don't interfere.
- Two managers can't approve same CR simultaneously with race conditions

**D - Durability:** Committed changes persist even after system crash.
- Once approval is committed, it survives server restart

### Q25: What are transactions and when would you use them?

**Answer:** Transaction groups multiple SQL statements into atomic unit using `BEGIN`, `COMMIT`, `ROLLBACK`.

**Example - Approve change request atomically:**
```sql
BEGIN;

INSERT INTO approvals (id, change_request_id, reviewer_id, ...)
VALUES (...);

UPDATE change_requests 
SET status = 'Approved' 
WHERE id = 'CR-20260209-12345';

INSERT INTO activity_feed (...)
VALUES (...);

COMMIT;  -- All succeed together, or ROLLBACK if any fails
```

---

## 6. Design Justification

### Q26: Why did you choose this particular database schema design?

**Answer:** Design driven by these requirements:
1. **Hierarchical approval workflow** → User specialization with ISA hierarchy
2. **One commit = one approval request** → 1:1 relationship with total participation
3. **Track file changes** → Weak entity CHANGE_REQUEST_FILES
4. **Multiple approval levels** → M:N relationship via approvals table
5. **Audit trails** → Historical tracking with audit_logs and activity_feed
6. **Performance** → Indexed frequently-queried columns

### Q27: What alternatives did you consider for the user hierarchy?

**Answer:**
**Considered:**
1. **Single table with discriminator** ✅ CHOSEN
   - Pros: Simple queries, easy level changes
   - Cons: NULL attributes for some user types

2. **Table per subclass** (developers, managers, senior_managers)
   - Pros: No NULL attributes
   - Cons: Complex queries with UNION, hard to query all users

3. **Table per concrete class** (user base + subclass tables)
   - Pros: Normalized, no redundancy
   - Cons: Requires JOINs for simple queries, update complexity

**Chose #1 for simplicity** - only 3 levels with minimal attribute differences.

### Q28: Why separate commits from change_requests instead of combining them?

**Answer:** Separation provides:
1. **Single Responsibility:** Commits track code changes, CRs track approval workflow
2. **Reusability:** Could have multiple CRs for same commit (if rejected and resubmitted)
3. **Data Integrity:** Commit data (hash, message) is immutable; CR data (status, approvals) changes frequently
4. **Query Performance:** Lighter commits table for Git operations, heavier CR table for approval workflows

### Q29: How does your design support scalability?

**Answer:**
1. **Indexes:** 25+ indexes on all frequent query patterns
2. **Partitioning ready:** timestamp columns (submitted_at, committed_at) enable date-based partitioning
3. **Denormalization:** developer_count cached for quick hierarchy queries
4. **Surrogate keys:** Auto-increment IDs allow efficient indexing
5. **JSON columns:** metadata in activity_feed allows flexible logging without schema changes

### Q30: How do you handle data integrity?

**Answer:**
**Entity Integrity:**
- Primary keys (NOT NULL, UNIQUE) on all tables

**Referential Integrity:**
- Foreign keys with CASCADE/SET NULL to prevent orphans

**Domain Integrity:**
- CHECK constraints on level (1,2,3), risk_level, status
- ENUM types limit valid values
- NOT NULL on mandatory fields

**Business Rules:**
- Triggers update developer_count automatically
- Stored procedures enforce approval workflow logic
- Unique constraints prevent duplicate files per CR

---

## 7. Common Viva Questions

### Q31: What challenges did you face in this project?

**Answer:**
1. **Modeling specialization:** Deciding between single-table vs multiple-table approach for user hierarchy
2. **Weak entity identification:** Understanding when file_path needs change_request_id to be meaningful
3. **Total participation:** Ensuring every commit has exactly one change request through NOT NULL + business logic
4. **Denormalization trade-offs:** Balancing normalization principles with performance needs (developer_count, reviewer_level)

### Q32: If you could redesign, what would you change?

**Answer:**
1. **Add soft deletes:** Instead of CASCADE delete, add `is_deleted` flag to preserve audit history
2. **Implement versioning:** Track changes to change_requests over time
3. **Add caching layer:** Cache frequently-accessed approval counts and status summaries
4. **Partition large tables:** Partition activity_feed and audit_logs by date for better performance

### Q33: How would you test this database design?

**Answer:**
1. **Referential Integrity Tests:**
   - Try inserting CR with non-existent author_id (should fail)
   - Delete user, verify CASCADE behavior

2. **Constraint Tests:**
   - Insert invalid level value (should fail CHECK)
   - Insert duplicate username (should fail UNIQUE)

3. **Business Logic Tests:**
   - Create commit, verify CR auto-generated
   - Add developer, verify manager's developer_count increments

4. **Performance Tests:**
   - Query pending CRs, verify index usage (EXPLAIN)
   - Test with 1M records, measure query times

### Q34: Explain your choice of MySQL over PostgreSQL/MongoDB.

**Answer:**
**MySQL chosen for:**
1. **Relational data:** Strong relationships (FKs) between users, commits, CRs, approvals
2. **ACID compliance:** Critical for approval workflows where consistency is mandatory
3. **Wide adoption:** Industry standard, good tooling, easy deployment
4. **Performance:** Excellent for read-heavy workloads (dashboards, reports)

**MongoDB not suitable:** Schema is well-defined and stable, not document-oriented; requires strict referential integrity.

**PostgreSQL alternative:** Would work equally well, offers advanced features (JSONB, full-text search) but MySQL is simpler for this use case.

### Q35: How does your system enforce the approval workflow rules?

**Answer:**
**Database Level:**
- Foreign keys ensure valid users and change requests
- ENUM types limit status values
- NOT NULL on critical fields

**Application Level (enforced via stored procedures/triggers):**
1. Developer submits → Status = 'Pending'
2. Manager approves → 
   - If risk < High: Status = 'Approved'
   - If risk >= High: Status = 'Awaiting Senior Approval', set requires_senior_approval = TRUE
3. Senior Manager approves → Status = 'Approved'
4. Any rejection → Status = 'Rejected'

**Validation:** Application code checks reviewer's level matches required approval level before inserting approval.

---

## Quick Reference: Key Points to Remember

### ER Model
✅ Chen notation with all attribute types (key, derived, multi-valued)  
✅ Weak entity CHANGE_REQUEST_FILES with double border  
✅ ISA hierarchy with disjoint (⊥) constraint  
✅ Total participation (double line) on GENERATES relationship  
✅ Identifying relationship HAS_FILES (double diamond)

### Mapping Rules
✅ Rule 1: Entities → Tables  
✅ Rule 2: Weak entities → Composite key  
✅ Rule 3: 1:1 → FK in either table  
✅ Rule 4: 1:N → FK in N-side  
✅ Rule 7: Specialization → Single table with discriminator

### Normalization
✅ 3NF achieved  
✅ Two justified denormalizations: developer_count, reviewer_level  
✅ No partial or transitive dependencies

### SQL Mastery
✅ Write JOINs (INNER, LEFT) confidently  
✅ Use aggregate functions (COUNT, AVG) with GROUP BY  
✅ Understand subqueries and CTEs  
✅ Explain indexes and when to use them  
✅ Know CASCADE vs SET NULL for foreign keys

---

## Final Tips for Viva

1. **Be confident but honest:** If unsure, reason through the answer logically
2. **Use examples:** Reference actual tables/columns from your schema
3. **Justify decisions:** Every design choice has a reason - explain it
4. **Know trade-offs:** Understand pros/cons of your approaches
5. **Connect to theory:** Link practical decisions to database theory concepts
6. **Practice SQL:** Write queries on paper/whiteboard quickly
7. **Understand business logic:** Know WHY the system works this way, not just HOW

---

**Good luck with your viva! 🎯**

---

**Document Version:** 1.0  
**Last Updated:** February 9, 2026  
**Total Marks:** 5/15
