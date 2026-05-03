# Database Documentation - Review 1 Submission

This folder contains all deliverables for **Review 1** of the DBMS course (21CSC205P).

---

## 📂 Quick Navigation

### 🎯 For Grading (Recommended Order)

1. **Start Here:** [`SUBMISSION-SUMMARY.md`](SUBMISSION-SUMMARY.md)  
   → Overview of all components, grading checklist, project highlights

2. **Component 1 - ER Model (5 marks):**  
   → Open [`ratify-er-diagram-final.drawio`](ratify-er-diagram-final.drawio) in VS Code Draw.io extension  
   → Complete Chen ER diagram with all notation, optimized for A4 printing

3. **Component 2 - Mapping (5 marks):**  
   → Read [`ER-TO-RELATIONAL-MAPPING.md`](ER-TO-RELATIONAL-MAPPING.md) for complete transformation documentation  
   → Review [`schema-hierarchical.sql`](schema-hierarchical.sql) for SQL implementation  
   → Check [`SQL-QUERIES.md`](SQL-QUERIES.md) for DDL/DML/DQL examples

4. **Component 3 - Viva (5 marks):**  
   → Review [`VIVA-PREPARATION.md`](VIVA-PREPARATION.md) for Q&A preparation  
   → 35 questions covering all concepts with detailed answers

---

## 📄 Review 1 Files

### Core Deliverables

| File | Purpose | Status |
|------|---------|--------|
| **ratify-er-diagram-final.drawio** | Complete Chen ER diagram | ✅ Final |
| **ER-TO-RELATIONAL-MAPPING.md** | ER-to-relational transformation rules | ✅ Complete |
| **schema-hierarchical.sql** | Production SQL schema (8 tables, 25+ indexes) | ✅ Tested |
| **SQL-QUERIES.md** | 50+ SQL examples (DDL/DML/DQL) | ✅ Complete |
| **VIVA-PREPARATION.md** | 35 Q&A for viva preparation | ✅ Ready |
| **SUBMISSION-SUMMARY.md** | Submission checklist & overview | ✅ Complete |

---

## 🎓 Assessment Mapping

| Component | Max Marks | Files | Expected |
|-----------|-----------|-------|----------|
| **ER Model** | 5 | ratify-er-diagram-final.drawio | 5/5 |
| **Mapping** | 5 | ER-TO-RELATIONAL-MAPPING.md, schema-hierarchical.sql, SQL-QUERIES.md | 5/5 |
| **Viva** | 5 | VIVA-PREPARATION.md | 4-5/5 |
| **TOTAL** | **15** | **All Files** | **14-15/15** |

---

## 🔍 Quick Verification

### Test ER Diagram
```bash
# Open in VS Code with Draw.io extension
code ratify-er-diagram-final.drawio

# Verify:
# ✅ All entities (USERS, COMMITS, CHANGE_REQUESTS, APPROVALS, CHANGE_REQUEST_FILES)
# ✅ Weak entity (double border), identifying relationship (double diamond)
# ✅ ISA specialization with disjoint ⊥ symbol
# ✅ Total participation (double line on GENERATES)
# ✅ All attribute types (key underlined, derived dashed, multi-valued thick)
```

### Test SQL Schema
```bash
# Execute schema
mysql -u root -p < schema-hierarchical.sql

# Verify
mysql -u root -p ratify -e "SHOW TABLES;"
# Expected: 8 tables (users, commits, change_requests, change_request_files, 
#                     approvals, merge_status, audit_logs, activity_feed)

# Check views
mysql -u root -p ratify -e "SELECT * FROM pending_requests_view LIMIT 5;"
```

---

## 💡 Key Features

### ER Model Excellence
✅ Complete Chen notation (weak entity, identifying relationship, specialization)  
✅ Professional layout - symmetrical, no overlaps, A4-optimized  
✅ All attribute types demonstrated (key, derived, multi-valued, partial key)  
✅ Total participation and cardinality correctly shown  

### Relational Design
✅ 8 tables: 5 main entities + 3 auxiliary  
✅ 8 foreign key relationships (including 2 self-referencing)  
✅ 25+ indexes for performance  
✅ 3NF normalized with justified denormalizations  
✅ Complete constraints (PK, FK, CHECK, UNIQUE, NOT NULL)  

### SQL Mastery
✅ DDL: CREATE, ALTER, DROP examples  
✅ DML: INSERT, UPDATE, DELETE patterns  
✅ DQL: JOINs, subqueries, CTEs, window functions  
✅ Database objects: Views, procedures, triggers  

---

## 📊 Project Statistics

- **Tables:** 8 (5 core + 3 auxiliary)
- **Relationships:** 8 foreign keys
- **Indexes:** 25+ for optimization
- **Views:** 3 for common queries
- **Documentation:** 2,500+ lines
- **SQL Examples:** 50+ queries
- **Viva Questions:** 35 with answers

---

## Database Structure (Implementation Details)

### Tables

1. **users** - User hierarchy (Developer/Manager/Senior Manager with ISA specialization)
2. **commits** - Git commit metadata
3. **change_requests** - Core approval workflow
4. **change_request_files** - Weak entity for affected files
5. **approvals** - Approval/rejection actions
6. **merge_status** - Merge tracking
7. **audit_logs** - System audit trail
8. **activity_feed** - Real-time activity updates

### Views

- **pending_requests_view** - Pending requests with author info
- **change_request_details_view** - Complete request details with approvals
- **team_hierarchy_view** - User organizational hierarchy

---

## Setup Instructions

### Prerequisites

- MySQL 8.0 or higher
- VS Code with Draw.io extension (for ER diagram)

### Database Setup

```bash
# 1. Create database and tables
mysql -u root -p < schema-hierarchical.sql

# 2. Verify tables created
mysql -u root -p ratify -e "SHOW TABLES;"

# 3. Check views
mysql -u root -p ratify -e "SELECT * FROM team_hierarchy_view;"
```

---

## ✅ Pre-Submission Checklist

Before final review:

- [x] ER diagram opens correctly in Draw.io
- [x] All markdown files render properly
- [x] SQL schema executes without errors
- [x] All required files present
- [x] Documentation complete and professional
- [x] Grading checklist verified

---

## 📞 Contact

**Student:** [Your Name]  
**Roll No:** [Your Roll Number]  
**Course:** 21CSC205P DBMS  
**Review:** Review 1 (15 marks)

---

**Submission Date:** February 9, 2026  
**Status:** ✅ Ready for Evaluation

---

*All work is original and prepared for academic evaluation.*
  queueLimit: 0
});

export default pool;
```

## Troubleshooting

### Connection Issues

If you get connection errors:

1. **Check MySQL is running:**
   ```bash
   mysql -u root -p
   ```

2. **Verify credentials:**
   ```sql
   SELECT user, host FROM mysql.user WHERE user='root';
   ```

3. **Grant privileges if needed:**
   ```sql
   GRANT ALL PRIVILEGES ON ratify.* TO 'root'@'localhost';
   FLUSH PRIVILEGES;
   ```

### Authentication Plugin Issues

If you see "ER_NOT_SUPPORTED_AUTH_MODE":

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'password';
FLUSH PRIVILEGES;
```

### Reset Database

To completely reset:

```sql
DROP DATABASE ratify;
```

Then re-run `schema.sql` and `seed.sql`.

## Query Examples

### Get pending requests for manager dashboard
```sql
SELECT * FROM pending_requests_view 
WHERE status = 'Pending' 
ORDER BY submitted_at DESC;
```

### Get user's change requests
```sql
CALL GetChangeRequestsByUser('dev1');
```

### Find conflicting requests
```sql
CALL GetConflictingRequests('cr-001');
```

### Get complete request details with history
```sql
SELECT * FROM change_request_details_view 
WHERE request_id = 'cr-001';
```

### Get recent activity feed
```sql
SELECT * FROM activity_feed 
ORDER BY created_at DESC 
LIMIT 10;
```

## Performance Considerations

The schema includes indexes on:
- Foreign keys (automatic with InnoDB)
- Frequently queried columns (status, author_id, submitted_at)
- Composite indexes for common query patterns

## Security Notes

⚠️ **Development Only:**
- Current credentials (`root`/`password`) are for development only
- Never use these in production
- Use environment variables for credentials
- Implement proper user management and permissions in production

## Future Enhancements

- [ ] Add database migrations system (Prisma/Knex/TypeORM)
- [ ] Implement backup/restore procedures
- [ ] Add triggers for automatic audit logging
- [ ] Optimize queries with EXPLAIN analysis
- [ ] Add full-text search indexes for commit messages
- [ ] Implement partitioning for large audit_logs table
