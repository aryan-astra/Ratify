USE ratify;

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
    NULLIF(SUM(CASE WHEN cr.status IN ('Approved','Rejected') THEN 1 ELSE 0 END), 0),
    2
  ) AS approval_rate
FROM users m
LEFT JOIN users d ON d.manager_id = m.id AND d.level = 1
LEFT JOIN change_requests cr ON cr.author_id = d.id
WHERE m.level = 2
GROUP BY m.id, m.username, m.full_name, m.team_id;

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
