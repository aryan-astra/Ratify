USE ratify;
SELECT '3.1-Q2' AS section;
SELECT tc.CONSTRAINT_NAME, cc.CHECK_CLAUSE
FROM information_schema.TABLE_CONSTRAINTS tc
JOIN information_schema.CHECK_CONSTRAINTS cc
  ON tc.CONSTRAINT_SCHEMA = cc.CONSTRAINT_SCHEMA
 AND tc.CONSTRAINT_NAME = cc.CONSTRAINT_NAME
WHERE tc.TABLE_SCHEMA='ratify' AND tc.TABLE_NAME='users' AND tc.CONSTRAINT_TYPE='CHECK';

SELECT '3.1-Q3' AS section;
SELECT change_request_id, reviewer_id, COUNT(*) AS duplicate_count
FROM approvals
GROUP BY change_request_id, reviewer_id
HAVING COUNT(*) > 1;

SELECT '3.2-Q2' AS section;
SELECT cr.risk_level, ROUND(AVG(c.files_changed),2) AS avg_files_changed, COUNT(*) AS request_count
FROM change_requests cr
JOIN commits c ON cr.commit_id = c.id
GROUP BY cr.risk_level
ORDER BY FIELD(cr.risk_level,'Critical','High','Medium','Low');

SELECT '3.2-Q3' AS section;
SELECT m.username AS manager, COUNT(cr.id) AS pending_requests
FROM users m
LEFT JOIN users d ON d.manager_id = m.id AND d.level = 1
LEFT JOIN change_requests cr ON cr.author_id = d.id AND cr.status='Pending'
WHERE m.level=2
GROUP BY m.id, m.username
ORDER BY pending_requests DESC, m.username
LIMIT 10;

SELECT '3.3-Q2' AS section;
SELECT username AS participant
FROM users
WHERE id IN (SELECT author_id FROM change_requests)
UNION
SELECT username AS participant
FROM users
WHERE id IN (SELECT reviewer_id FROM approvals)
ORDER BY participant
LIMIT 15;

SELECT '3.3-Q3' AS section;
SELECT id AS request_id, status
FROM change_requests
WHERE status='Rejected'
UNION
SELECT id AS request_id, status
FROM change_requests
WHERE status='Merged'
ORDER BY request_id
LIMIT 15;

SELECT '3.4-Q2' AS section;
SELECT cr.id, c.files_changed, cr.risk_level
FROM change_requests cr
JOIN commits c ON cr.commit_id=c.id
WHERE c.files_changed > (
  SELECT AVG(files_changed) FROM commits
)
ORDER BY c.files_changed DESC
LIMIT 10;

SELECT '3.4-Q3' AS section;
SELECT m.id AS manager_id, m.username
FROM users m
WHERE m.level=2
  AND EXISTS (
    SELECT 1
    FROM users d
    JOIN change_requests cr ON cr.author_id=d.id
    WHERE d.manager_id=m.id AND cr.status='Pending'
  )
ORDER BY m.username
LIMIT 10;

SELECT '3.5-Q2' AS section;
SELECT cr.id, cr.status, COUNT(a.id) AS total_approvals
FROM change_requests cr
LEFT JOIN approvals a ON a.change_request_id=cr.id
GROUP BY cr.id, cr.status
ORDER BY total_approvals DESC, cr.id
LIMIT 12;

SELECT '3.5-Q3' AS section;
SELECT d.username AS developer, m.username AS manager, sm.username AS senior_manager
FROM users d
LEFT JOIN users m ON d.manager_id = m.id
LEFT JOIN users sm ON d.senior_manager_id = sm.id
WHERE d.level=1
ORDER BY d.username
LIMIT 12;

SELECT '3.6-Q2' AS section;
SELECT id, author, risk_level, status, hours_pending
FROM pending_requests_view
WHERE risk_level IN ('Critical','High')
ORDER BY hours_pending DESC
LIMIT 10;

SELECT '3.6-Q3' AS section;
SELECT manager_id, manager_username, COUNT(developer_id) AS developers_in_view
FROM team_hierarchy_view
GROUP BY manager_id, manager_username
ORDER BY developers_in_view DESC, manager_username
LIMIT 10;

SELECT '3.7-Q2' AS section;
SELECT TRIGGER_NAME, EVENT_MANIPULATION, EVENT_OBJECT_TABLE, ACTION_TIMING
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA='ratify' AND TRIGGER_NAME='trg_after_insert_trigger_demo';

SELECT '3.7-Q3' AS section;
INSERT INTO trigger_demo_events (event_name) VALUES ('Review2 Trigger Validation - Second Run');
SELECT id, event_id, action_note
FROM trigger_demo_audit
ORDER BY id DESC
LIMIT 2;

SELECT '3.8-Q2' AS section;
CALL sp_generate_pending_summary_by_manager();
SELECT COUNT(*) AS cursor_generated_rows FROM cursor_demo_summary;

SELECT '3.8-Q3' AS section;
SELECT manager_id, pending_requests
FROM cursor_demo_summary
ORDER BY pending_requests DESC, manager_id
LIMIT 1;
