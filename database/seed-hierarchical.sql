-- =====================================================
-- Ratify Seed Data (Indian Names & Comprehensive Scenarios)
-- =====================================================

USE ratify;

-- =====================================================
-- Seed Senior Managers (3 pre-created - cannot signup)
-- =====================================================
INSERT INTO users (id, username, email, full_name, level, manager_id, senior_manager_id, team_id, developer_count) VALUES
('sm1', 'rajesh.kumar', 'rajesh.kumar@ratify.com', 'Rajesh Kumar', 3, NULL, NULL, 'SENIOR_TEAM_1', 0),
('sm2', 'priya.sharma', 'priya.sharma@ratify.com', 'Priya Sharma', 3, NULL, NULL, 'SENIOR_TEAM_2', 0),
('sm3', 'anil.verma', 'anil.verma@ratify.com', 'Anil Verma', 3, NULL, NULL, 'SENIOR_TEAM_3', 0);

-- =====================================================
-- Seed Managers (15 managers, distributed under senior managers)
-- =====================================================
INSERT INTO users (id, username, email, full_name, level, manager_id, senior_manager_id, team_id, developer_count) VALUES
-- Under Senior Manager 1 (Rajesh Kumar)
('mgr1', 'amit.patel', 'amit.patel@ratify.com', 'Amit Patel', 2, NULL, 'sm1', 'TEAM_ALPHA', 0),
('mgr2', 'sneha.reddy', 'sneha.reddy@ratify.com', 'Sneha Reddy', 2, NULL, 'sm1', 'TEAM_BETA', 0),
('mgr3', 'vikram.singh', 'vikram.singh@ratify.com', 'Vikram Singh', 2, NULL, 'sm1', 'TEAM_GAMMA', 0),
('mgr4', 'anjali.mehta', 'anjali.mehta@ratify.com', 'Anjali Mehta', 2, NULL, 'sm1', 'TEAM_DELTA', 0),
('mgr5', 'rahul.joshi', 'rahul.joshi@ratify.com', 'Rahul Joshi', 2, NULL, 'sm1', 'TEAM_EPSILON', 0),

-- Under Senior Manager 2 (Priya Sharma)
('mgr6', 'kavya.krishnan', 'kavya.krishnan@ratify.com', 'Kavya Krishnan', 2, NULL, 'sm2', 'TEAM_ZETA', 0),
('mgr7', 'arjun.nair', 'arjun.nair@ratify.com', 'Arjun Nair', 2, NULL, 'sm2', 'TEAM_ETA', 0),
('mgr8', 'pooja.desai', 'pooja.desai@ratify.com', 'Pooja Desai', 2, NULL, 'sm2', 'TEAM_THETA', 0),
('mgr9', 'sanjay.gupta', 'sanjay.gupta@ratify.com', 'Sanjay Gupta', 2, NULL, 'sm2', 'TEAM_IOTA', 0),
('mgr10', 'deepika.rao', 'deepika.rao@ratify.com', 'Deepika Rao', 2, NULL, 'sm2', 'TEAM_KAPPA', 0),

-- Under Senior Manager 3 (Anil Verma)
('mgr11', 'rohan.chopra', 'rohan.chopra@ratify.com', 'Rohan Chopra', 2, NULL, 'sm3', 'TEAM_LAMBDA', 0),
('mgr12', 'meera.iyer', 'meera.iyer@ratify.com', 'Meera Iyer', 2, NULL, 'sm3', 'TEAM_MU', 0),
('mgr13', 'karan.bhatia', 'karan.bhatia@ratify.com', 'Karan Bhatia', 2, NULL, 'sm3', 'TEAM_NU', 0),
('mgr14', 'nisha.pillai', 'nisha.pillai@ratify.com', 'Nisha Pillai', 2, NULL, 'sm3', 'TEAM_XI', 0),
('mgr15', 'manoj.saxena', 'manoj.saxena@ratify.com', 'Manoj Saxena', 2, NULL, 'sm3', 'TEAM_OMICRON', 0);

-- =====================================================
-- Seed Developers (100 developers, ~6-7 per manager)
-- =====================================================
INSERT INTO users (id, username, email, full_name, level, manager_id, senior_manager_id, team_id, developer_count) VALUES
-- Team Alpha (Manager: Amit Patel)
('dev1', 'aditya.sharma', 'aditya.sharma@ratify.com', 'Aditya Sharma', 1, 'mgr1', 'sm1', 'TEAM_ALPHA', 0),
('dev2', 'ritika.malhotra', 'ritika.malhotra@ratify.com', 'Ritika Malhotra', 1, 'mgr1', 'sm1', 'TEAM_ALPHA', 0),
('dev3', 'varun.kapoor', 'varun.kapoor@ratify.com', 'Varun Kapoor', 1, 'mgr1', 'sm1', 'TEAM_ALPHA', 0),
('dev4', 'shruti.agarwal', 'shruti.agarwal@ratify.com', 'Shruti Agarwal', 1, 'mgr1', 'sm1', 'TEAM_ALPHA', 0),
('dev5', 'nikhil.ranjan', 'nikhil.ranjan@ratify.com', 'Nikhil Ranjan', 1, 'mgr1', 'sm1', 'TEAM_ALPHA', 0),
('dev6', 'tanvi.bhatt', 'tanvi.bhatt@ratify.com', 'Tanvi Bhatt', 1, 'mgr1', 'sm1', 'TEAM_ALPHA', 0),
('dev7', 'kunal.dubey', 'kunal.dubey@ratify.com', 'Kunal Dubey', 1, 'mgr1', 'sm1', 'TEAM_ALPHA', 0),

-- Team Beta (Manager: Sneha Reddy)
('dev8', 'isha.pandey', 'isha.pandey@ratify.com', 'Isha Pandey', 1, 'mgr2', 'sm1', 'TEAM_BETA', 0),
('dev9', 'ankit.sinha', 'ankit.sinha@ratify.com', 'Ankit Sinha', 1, 'mgr2', 'sm1', 'TEAM_BETA', 0),
('dev10', 'priyanka.bansal', 'priyanka.bansal@ratify.com', 'Priyanka Bansal', 1, 'mgr2', 'sm1', 'TEAM_BETA', 0),
('dev11', 'harsh.tiwari', 'harsh.tiwari@ratify.com', 'Harsh Tiwari', 1, 'mgr2', 'sm1', 'TEAM_BETA', 0),
('dev12', 'divya.kulkarni', 'divya.kulkarni@ratify.com', 'Divya Kulkarni', 1, 'mgr2', 'sm1', 'TEAM_BETA', 0),
('dev13', 'rohit.mishra', 'rohit.mishra@ratify.com', 'Rohit Mishra', 1, 'mgr2', 'sm1', 'TEAM_BETA', 0),
('dev14', 'swati.chauhan', 'swati.chauhan@ratify.com', 'Swati Chauhan', 1, 'mgr2', 'sm1', 'TEAM_BETA', 0),

-- Team Gamma (Manager: Vikram Singh)
('dev15', 'akash.thakur', 'akash.thakur@ratify.com', 'Akash Thakur', 1, 'mgr3', 'sm1', 'TEAM_GAMMA', 0),
('dev16', 'neha.bajaj', 'neha.bajaj@ratify.com', 'Neha Bajaj', 1, 'mgr3', 'sm1', 'TEAM_GAMMA', 0),
('dev17', 'vishal.yadav', 'vishal.yadav@ratify.com', 'Vishal Yadav', 1, 'mgr3', 'sm1', 'TEAM_GAMMA', 0),
('dev18', 'simran.kohli', 'simran.kohli@ratify.com', 'Simran Kohli', 1, 'mgr3', 'sm1', 'TEAM_GAMMA', 0),
('dev19', 'gaurav.bhardwaj', 'gaurav.bhardwaj@ratify.com', 'Gaurav Bhardwaj', 1, 'mgr3', 'sm1', 'TEAM_GAMMA', 0),
('dev20', 'riya.chawla', 'riya.chawla@ratify.com', 'Riya Chawla', 1, 'mgr3', 'sm1', 'TEAM_GAMMA', 0),
('dev21', 'siddharth.vij', 'siddharth.vij@ratify.com', 'Siddharth Vij', 1, 'mgr3', 'sm1', 'TEAM_GAMMA', 0),

-- Team Delta (Manager: Anjali Mehta)
('dev22', 'ayush.arora', 'ayush.arora@ratify.com', 'Ayush Arora', 1, 'mgr4', 'sm1', 'TEAM_DELTA', 0),
('dev23', 'kirti.saxena', 'kirti.saxena@ratify.com', 'Kirti Saxena', 1, 'mgr4', 'sm1', 'TEAM_DELTA', 0),
('dev24', 'mohit.jain', 'mohit.jain@ratify.com', 'Mohit Jain', 1, 'mgr4', 'sm1', 'TEAM_DELTA', 0),
('dev25', 'shweta.menon', 'shweta.menon@ratify.com', 'Shweta Menon', 1, 'mgr4', 'sm1', 'TEAM_DELTA', 0),
('dev26', 'abhishek.das', 'abhishek.das@ratify.com', 'Abhishek Das', 1, 'mgr4', 'sm1', 'TEAM_DELTA', 0),
('dev27', 'pallavi.ghosh', 'pallavi.ghosh@ratify.com', 'Pallavi Ghosh', 1, 'mgr4', 'sm1', 'TEAM_DELTA', 0),
('dev28', 'tarun.dutta', 'tarun.dutta@ratify.com', 'Tarun Dutta', 1, 'mgr4', 'sm1', 'TEAM_DELTA', 0),

-- Team Epsilon (Manager: Rahul Joshi)
('dev29', 'kritika.shah', 'kritika.shah@ratify.com', 'Kritika Shah', 1, 'mgr5', 'sm1', 'TEAM_EPSILON', 0),
('dev30', 'vivek.chatterjee', 'vivek.chatterjee@ratify.com', 'Vivek Chatterjee', 1, 'mgr5', 'sm1', 'TEAM_EPSILON', 0),
('dev31', 'ananya.rane', 'ananya.rane@ratify.com', 'Ananya Rane', 1, 'mgr5', 'sm1', 'TEAM_EPSILON', 0),
('dev32', 'yash.sood', 'yash.sood@ratify.com', 'Yash Sood', 1, 'mgr5', 'sm1', 'TEAM_EPSILON', 0),
('dev33', 'sakshi.kandpal', 'sakshi.kandpal@ratify.com', 'Sakshi Kandpal', 1, 'mgr5', 'sm1', 'TEAM_EPSILON', 0),
('dev34', 'pranav.naik', 'pranav.naik@ratify.com', 'Pranav Naik', 1, 'mgr5', 'sm1', 'TEAM_EPSILON', 0),
('dev35', 'mansi.kaul', 'mansi.kaul@ratify.com', 'Mansi Kaul', 1, 'mgr5', 'sm1', 'TEAM_EPSILON', 0),

-- Team Zeta (Manager: Kavya Krishnan)
('dev36', 'karthik.nambiar', 'karthik.nambiar@ratify.com', 'Karthik Nambiar', 1, 'mgr6', 'sm2', 'TEAM_ZETA', 0),
('dev37', 'snehal.pawar', 'snehal.pawar@ratify.com', 'Snehal Pawar', 1, 'mgr6', 'sm2', 'TEAM_ZETA', 0),
('dev38', 'ashwin.hegde', 'ashwin.hegde@ratify.com', 'Ashwin Hegde', 1, 'mgr6', 'sm2', 'TEAM_ZETA', 0),
('dev39', 'vidya.shetty', 'vidya.shetty@ratify.com', 'Vidya Shetty', 1, 'mgr6', 'sm2', 'TEAM_ZETA', 0),
('dev40', 'sagar.deshpande', 'sagar.deshpande@ratify.com', 'Sagar Deshpande', 1, 'mgr6', 'sm2', 'TEAM_ZETA', 0),
('dev41', 'aparna.nayak', 'aparna.nayak@ratify.com', 'Aparna Nayak', 1, 'mgr6', 'sm2', 'TEAM_ZETA', 0),
('dev42', 'suresh.rao', 'suresh.rao@ratify.com', 'Suresh Rao', 1, 'mgr6', 'sm2', 'TEAM_ZETA', 0),

-- Team Eta (Manager: Arjun Nair)
('dev43', 'lakshmi.menon', 'lakshmi.menon@ratify.com', 'Lakshmi Menon', 1, 'mgr7', 'sm2', 'TEAM_ETA', 0),
('dev44', 'girish.kumar', 'girish.kumar@ratify.com', 'Girish Kumar', 1, 'mgr7', 'sm2', 'TEAM_ETA', 0),
('dev45', 'madhavi.iyer', 'madhavi.iyer@ratify.com', 'Madhavi Iyer', 1, 'mgr7', 'sm2', 'TEAM_ETA', 0),
('dev46', 'aravind.pillai', 'aravind.pillai@ratify.com', 'Aravind Pillai', 1, 'mgr7', 'sm2', 'TEAM_ETA', 0),
('dev47', 'reshma.thomas', 'reshma.thomas@ratify.com', 'Reshma Thomas', 1, 'mgr7', 'sm2', 'TEAM_ETA', 0),
('dev48', 'murali.krishna', 'murali.krishna@ratify.com', 'Murali Krishna', 1, 'mgr7', 'sm2', 'TEAM_ETA', 0),
('dev49', 'preethi.warrier', 'preethi.warrier@ratify.com', 'Preethi Warrier', 1, 'mgr7', 'sm2', 'TEAM_ETA', 0),

-- Team Theta (Manager: Pooja Desai)
('dev50', 'hardik.shah', 'hardik.shah@ratify.com', 'Hardik Shah', 1, 'mgr8', 'sm2', 'TEAM_THETA', 0),
('dev51', 'bhavna.trivedi', 'bhavna.trivedi@ratify.com', 'Bhavna Trivedi', 1, 'mgr8', 'sm2', 'TEAM_THETA', 0),
('dev52', 'darshan.parikh', 'darshan.parikh@ratify.com', 'Darshan Parikh', 1, 'mgr8', 'sm2', 'TEAM_THETA', 0),
('dev53', 'tanuja.gandhi', 'tanuja.gandhi@ratify.com', 'Tanuja Gandhi', 1, 'mgr8', 'sm2', 'TEAM_THETA', 0),
('dev54', 'chirag.mehta', 'chirag.mehta@ratify.com', 'Chirag Mehta', 1, 'mgr8', 'sm2', 'TEAM_THETA', 0),
('dev55', 'manisha.doshi', 'manisha.doshi@ratify.com', 'Manisha Doshi', 1, 'mgr8', 'sm2', 'TEAM_THETA', 0),
('dev56', 'jay.pandya', 'jay.pandya@ratify.com', 'Jay Pandya', 1, 'mgr8', 'sm2', 'TEAM_THETA', 0),

-- Team Iota (Manager: Sanjay Gupta)
('dev57', 'pankaj.verma', 'pankaj.verma@ratify.com', 'Pankaj Verma', 1, 'mgr9', 'sm2', 'TEAM_IOTA', 0),
('dev58', 'rachna.yadav', 'rachna.yadav@ratify.com', 'Rachna Yadav', 1, 'mgr9', 'sm2', 'TEAM_IOTA', 0),
('dev59', 'himanshu.gupta', 'himanshu.gupta@ratify.com', 'Himanshu Gupta', 1, 'mgr9', 'sm2', 'TEAM_IOTA', 0),
('dev60', 'kavita.singh', 'kavita.singh@ratify.com', 'Kavita Singh', 1, 'mgr9', 'sm2', 'TEAM_IOTA', 0),
('dev61', 'manish.bansal', 'manish.bansal@ratify.com', 'Manish Bansal', 1, 'mgr9', 'sm2', 'TEAM_IOTA', 0),
('dev62', 'sunita.bisht', 'sunita.bisht@ratify.com', 'Sunita Bisht', 1, 'mgr9', 'sm2', 'TEAM_IOTA', 0),
('dev63', 'amit.rawat', 'amit.rawat@ratify.com', 'Amit Rawat', 1, 'mgr9', 'sm2', 'TEAM_IOTA', 0),

-- Team Kappa (Manager: Deepika Rao)
('dev64', 'ravi.shankar', 'ravi.shankar@ratify.com', 'Ravi Shankar', 1, 'mgr10', 'sm2', 'TEAM_KAPPA', 0),
('dev65', 'sandhya.reddy', 'sandhya.reddy@ratify.com', 'Sandhya Reddy', 1, 'mgr10', 'sm2', 'TEAM_KAPPA', 0),
('dev66', 'srinivas.rao', 'srinivas.rao@ratify.com', 'Srinivas Rao', 1, 'mgr10', 'sm2', 'TEAM_KAPPA', 0),
('dev67', 'ramya.naidu', 'ramya.naidu@ratify.com', 'Ramya Naidu', 1, 'mgr10', 'sm2', 'TEAM_KAPPA', 0),
('dev68', 'venkat.raman', 'venkat.raman@ratify.com', 'Venkat Raman', 1, 'mgr10', 'sm2', 'TEAM_KAPPA', 0),
('dev69', 'shailaja.prasad', 'shailaja.prasad@ratify.com', 'Shailaja Prasad', 1, 'mgr10', 'sm2', 'TEAM_KAPPA', 0),
('dev70', 'pradeep.varma', 'pradeep.varma@ratify.com', 'Pradeep Varma', 1, 'mgr10', 'sm2', 'TEAM_KAPPA', 0),

-- Team Lambda (Manager: Rohan Chopra)
('dev71', 'ajay.singh', 'ajay.singh@ratify.com', 'Ajay Singh', 1, 'mgr11', 'sm3', 'TEAM_LAMBDA', 0),
('dev72', 'geeta.sharma', 'geeta.sharma@ratify.com', 'Geeta Sharma', 1, 'mgr11', 'sm3', 'TEAM_LAMBDA', 0),
('dev73', 'naveen.kumar', 'naveen.kumar@ratify.com', 'Naveen Kumar', 1, 'mgr11', 'sm3', 'TEAM_LAMBDA', 0),
('dev74', 'sulekha.rani', 'sulekha.rani@ratify.com', 'Sulekha Rani', 1, 'mgr11', 'sm3', 'TEAM_LAMBDA', 0),
('dev75', 'dinesh.chand', 'dinesh.chand@ratify.com', 'Dinesh Chand', 1, 'mgr11', 'sm3', 'TEAM_LAMBDA', 0),
('dev76', 'rekha.devi', 'rekha.devi@ratify.com', 'Rekha Devi', 1, 'mgr11', 'sm3', 'TEAM_LAMBDA', 0),
('dev77', 'sandeep.rathore', 'sandeep.rathore@ratify.com', 'Sandeep Rathore', 1, 'mgr11', 'sm3', 'TEAM_LAMBDA', 0),

-- Team Mu (Manager: Meera Iyer)
('dev78', 'balaji.swaminathan', 'balaji.swaminathan@ratify.com', 'Balaji Swaminathan', 1, 'mgr12', 'sm3', 'TEAM_MU', 0),
('dev79', 'lalitha.mani', 'lalitha.mani@ratify.com', 'Lalitha Mani', 1, 'mgr12', 'sm3', 'TEAM_MU', 0),
('dev80', 'ganesh.raman', 'ganesh.raman@ratify.com', 'Ganesh Raman', 1, 'mgr12', 'sm3', 'TEAM_MU', 0),
('dev81', 'meena.sundaram', 'meena.sundaram@ratify.com', 'Meena Sundaram', 1, 'mgr12', 'sm3', 'TEAM_MU', 0),
('dev82', 'suresh.narayanan', 'suresh.narayanan@ratify.com', 'Suresh Narayanan', 1, 'mgr12', 'sm3', 'TEAM_MU', 0),
('dev83', 'kamala.devi', 'kamala.devi@ratify.com', 'Kamala Devi', 1, 'mgr12', 'sm3', 'TEAM_MU', 0),
('dev84', 'rajendra.krishnan', 'rajendra.krishnan@ratify.com', 'Rajendra Krishnan', 1, 'mgr12', 'sm3', 'TEAM_MU', 0),

-- Team Nu (Manager: Karan Bhatia)
('dev85', 'sameer.singh', 'sameer.singh@ratify.com', 'Sameer Singh', 1, 'mgr13', 'sm3', 'TEAM_NU', 0),
('dev86', 'nidhi.malhotra', 'nidhi.malhotra@ratify.com', 'Nidhi Malhotra', 1, 'mgr13', 'sm3', 'TEAM_NU', 0),
('dev87', 'ashok.kumar', 'ashok.kumar@ratify.com', 'Ashok Kumar', 1, 'mgr13', 'sm3', 'TEAM_NU', 0),
('dev88', 'usha.rani', 'usha.rani@ratify.com', 'Usha Rani', 1, 'mgr13', 'sm3', 'TEAM_NU', 0),
('dev89', 'rajiv.kapoor', 'rajiv.kapoor@ratify.com', 'Rajiv Kapoor', 1, 'mgr13', 'sm3', 'TEAM_NU', 0),
('dev90', 'seema.arora', 'seema.arora@ratify.com', 'Seema Arora', 1, 'mgr13', 'sm3', 'TEAM_NU', 0),
('dev91', 'vijay.trehan', 'vijay.trehan@ratify.com', 'Vijay Trehan', 1, 'mgr13', 'sm3', 'TEAM_NU', 0),

-- Team Xi (Manager: Nisha Pillai)
('dev92', 'jose.mathew', 'jose.mathew@ratify.com', 'Jose Mathew', 1, 'mgr14', 'sm3', 'TEAM_XI', 0),
('dev93', 'lata.george', 'lata.george@ratify.com', 'Lata George', 1, 'mgr14', 'sm3', 'TEAM_XI', 0),
('dev94', 'antony.fernandes', 'antony.fernandes@ratify.com', 'Antony Fernandes', 1, 'mgr14', 'sm3', 'TEAM_XI', 0),
('dev95', 'maria.dsouza', 'maria.dsouza@ratify.com', 'Maria Dsouza', 1, 'mgr14', 'sm3', 'TEAM_XI', 0),
('dev96', 'thomas.joseph', 'thomas.joseph@ratify.com', 'Thomas Joseph', 1, 'mgr14', 'sm3', 'TEAM_XI', 0),
('dev97', 'rosa.peter', 'rosa.peter@ratify.com', 'Rosa Peter', 1, 'mgr14', 'sm3', 'TEAM_XI', 0),
('dev98', 'paul.vincent', 'paul.vincent@ratify.com', 'Paul Vincent', 1, 'mgr14', 'sm3', 'TEAM_XI', 0),

-- Team Omicron (Manager: Manoj Saxena)
('dev99', 'deepak.pandey', 'deepak.pandey@ratify.com', 'Deepak Pandey', 1, 'mgr15', 'sm3', 'TEAM_OMICRON', 0),
('dev100', 'anita.tiwari', 'anita.tiwari@ratify.com', 'Anita Tiwari', 1, 'mgr15', 'sm3', 'TEAM_OMICRON', 0);

-- Update developer counts for managers
UPDATE users SET developer_count = 7 WHERE id IN ('mgr1', 'mgr2', 'mgr3', 'mgr4', 'mgr5', 'mgr6', 'mgr7', 'mgr8', 'mgr9', 'mgr10', 'mgr11', 'mgr12', 'mgr13', 'mgr14');
UPDATE users SET developer_count = 2 WHERE id = 'mgr15';

-- =====================================================
-- Seed Commits (50+ commits with Indian context)
-- =====================================================
INSERT INTO commits (commit_hash, author_id, commit_message, branch, files_changed, committed_at) VALUES
-- Recent commits (last 24 hours)
('a1b2c3d', 'dev1', 'Fix: Payment gateway integration for UPI and Paytm', 'feature/payment-gateway', 5, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('e4f5g6h', 'dev8', 'Critical: SQL injection vulnerability in login endpoint', 'hotfix/security-patch', 2, DATE_SUB(NOW(), INTERVAL 3 HOUR)),
('i7j8k9l', 'dev15', 'Feature: Add support for regional languages (Hindi, Tamil, Telugu)', 'feature/i18n-support', 12, DATE_SUB(NOW(), INTERVAL 4 HOUR)),
('m0n1o2p', 'dev22', 'Refactor: Database connection pool optimization', 'refactor/db-performance', 4, DATE_SUB(NOW(), INTERVAL 5 HOUR)),
('q3r4s5t', 'dev29', 'Docs: API documentation for GST calculation module', 'docs/gst-api', 8, DATE_SUB(NOW(), INTERVAL 6 HOUR)),
('u6v7w8x', 'dev36', 'Feature: Aadhaar verification integration', 'feature/aadhaar-kyc', 6, DATE_SUB(NOW(), INTERVAL 7 HOUR)),
('y9z0a1b', 'dev43', 'Fix: Timezone issues for IST in date formatting', 'bugfix/timezone-ist', 3, DATE_SUB(NOW(), INTERVAL 8 HOUR)),
('c2d3e4f', 'dev50', 'Critical: Race condition in ticket booking system during festival rush', 'hotfix/concurrency-fix', 7, DATE_SUB(NOW(), INTERVAL 9 HOUR)),
('g5h6i7j', 'dev57', 'Feature: WhatsApp notification integration', 'feature/whatsapp-notify', 5, DATE_SUB(NOW(), INTERVAL 10 HOUR)),
('k8l9m0n', 'dev64', 'Performance: Optimize product search for Diwali sale load', 'perf/search-optimization', 9, DATE_SUB(NOW(), INTERVAL 12 HOUR)),

-- Commits from 1-3 days ago
('o1p2q3r', 'dev3', 'Feature: Multi-currency support (INR, USD, EUR)', 'feature/multi-currency', 11, DATE_SUB(NOW(), INTERVAL 28 HOUR)),
('s4t5u6v', 'dev10', 'Fix: Mobile responsive issues on Redmi and Samsung devices', 'bugfix/mobile-responsive', 6, DATE_SUB(NOW(), INTERVAL 32 HOUR)),
('w7x8y9z', 'dev17', 'Feature: Add Razorpay payment option', 'feature/razorpay', 8, DATE_SUB(NOW(), INTERVAL 40 HOUR)),
('a0b1c2d', 'dev24', 'Refactor: Migrate from MySQL to PostgreSQL', 'refactor/postgres-migration', 25, DATE_SUB(NOW(), INTERVAL 48 HOUR)),
('e3f4g5h', 'dev31', 'Critical: Fix OTP expiry logic for 2FA', 'hotfix/otp-expiry', 3, DATE_SUB(NOW(), INTERVAL 52 HOUR)),
('i6j7k8l', 'dev38', 'Feature: Add pan-India pincode validation', 'feature/pincode-validator', 4, DATE_SUB(NOW(), INTERVAL 60 HOUR)),
('m9n0o1p', 'dev45', 'Docs: User guide in Hindi and English', 'docs/bilingual-guide', 15, DATE_SUB(NOW(), INTERVAL 68 HOUR)),
('q2r3s4t', 'dev52', 'Fix: Invoice GST calculation for interstate transactions', 'bugfix/gst-interstate', 5, DATE_SUB(NOW(), INTERVAL 72 HOUR)),

-- Commits from 4-7 days ago
('u5v6w7x', 'dev4', 'Feature: Integration with NPCI for UPI payments', 'feature/npci-upi', 13, DATE_SUB(NOW(), INTERVAL 96 HOUR)),
('y8z9a0b', 'dev11', 'Performance: Redis caching for frequently accessed data', 'perf/redis-cache', 7, DATE_SUB(NOW(), INTERVAL 108 HOUR)),
('c1d2e3f', 'dev18', 'Feature: Train booking API integration with IRCTC', 'feature/irctc-booking', 18, DATE_SUB(NOW(), INTERVAL 120 HOUR)),
('g4h5i6j', 'dev25', 'Critical: Memory leak in session management', 'hotfix/memory-leak', 4, DATE_SUB(NOW(), INTERVAL 132 HOUR)),
('k7l8m9n', 'dev32', 'Refactor: Microservices architecture for order processing', 'refactor/microservices', 42, DATE_SUB(NOW(), INTERVAL 144 HOUR)),
('o0p1q2r', 'dev39', 'Feature: Email templates for festival greetings', 'feature/festival-emails', 9, DATE_SUB(NOW(), INTERVAL 156 HOUR)),
('s3t4u5v', 'dev46', 'Fix: Date picker not displaying Indian holidays', 'bugfix/holiday-calendar', 2, DATE_SUB(NOW(), INTERVAL 168 HOUR)),

-- Older commits (1-2 weeks ago)
('w6x7y8z', 'dev5', 'Feature: Support for Indian banks in payment gateway', 'feature/indian-banks', 10, DATE_SUB(NOW(), INTERVAL 10 DAY)),
('a9b0c1d', 'dev12', 'Docs: Compliance document for RBI regulations', 'docs/rbi-compliance', 6, DATE_SUB(NOW(), INTERVAL 11 DAY)),
('e2f3g4h', 'dev19', 'Performance: Image optimization for slow 3G connections', 'perf/image-optimization', 8, DATE_SUB(NOW(), INTERVAL 12 DAY)),
('i5j6k7l', 'dev26', 'Feature: Vernacular voice search (Hindi, Marathi)', 'feature/voice-search', 14, DATE_SUB(NOW(), INTERVAL 13 DAY)),
('m8n9o0p', 'dev33', 'Fix: Incorrect tax calculation for Special Economic Zones', 'bugfix/sez-tax', 3, DATE_SUB(NOW(), INTERVAL 14 DAY)),

-- Various scenarios for testing
('p1q2r3s', 'dev6', 'Feature: Dark mode support', 'feature/dark-mode', 16, DATE_SUB(NOW(), INTERVAL 5 HOUR)),
('t4u5v6w', 'dev13', 'Critical: Unauthorized access to admin panel', 'hotfix/admin-security', 2, DATE_SUB(NOW(), INTERVAL 11 HOUR)),
('x7y8z9a', 'dev20', 'Refactor: Clean up deprecated API endpoints', 'refactor/api-cleanup', 22, DATE_SUB(NOW(), INTERVAL 36 HOUR)),
('b0c1d2e', 'dev27', 'Feature: Chatbot with Hindi language support', 'feature/hindi-chatbot', 11, DATE_SUB(NOW(), INTERVAL 44 HOUR)),
('f3g4h5i', 'dev34', 'Docs: Architecture diagrams for new developers', 'docs/architecture', 7, DATE_SUB(NOW(), INTERVAL 56 HOUR)),
('j6k7l8m', 'dev41', 'Performance: Database indexing for faster queries', 'perf/db-indexes', 5, DATE_SUB(NOW(), INTERVAL 64 HOUR)),
('n9o0p1q', 'dev48', 'Fix: Email encoding issues with Devanagari script', 'bugfix/email-encoding', 3, DATE_SUB(NOW(), INTERVAL 80 HOUR)),
('r2s3t4u', 'dev55', 'Feature: Integration with DigiLocker', 'feature/digilocker', 9, DATE_SUB(NOW(), INTERVAL 100 HOUR)),
('v5w6x7y', 'dev62', 'Critical: SQL query timeout during peak hours', 'hotfix/query-timeout', 4, DATE_SUB(NOW(), INTERVAL 116 HOUR)),
('z8a9b0c', 'dev69', 'Refactor: Move to cloud infrastructure (AWS Mumbai region)', 'refactor/aws-migration', 35, DATE_SUB(NOW(), INTERVAL 140 HOUR)),
('d1e2f3g', 'dev76', 'Feature: Analytics dashboard for business metrics', 'feature/analytics', 19, DATE_SUB(NOW(), INTERVAL 9 DAY)),
('h4i5j6k', 'dev83', 'Fix: Incorrect conversion rate for USD to INR', 'bugfix/currency-conversion', 2, DATE_SUB(NOW(), INTERVAL 8 DAY)),
('l7m8n9o', 'dev90', 'Feature: QR code generator for payment links', 'feature/qr-payments', 6, DATE_SUB(NOW(), INTERVAL 7 DAY)),
('p0q1r2s', 'dev97', 'Docs: Security best practices for Indian regulations', 'docs/security-guidelines', 4, DATE_SUB(NOW(), INTERVAL 6 DAY)),
('t3u4v5w', 'dev2', 'Performance: API response time optimization', 'perf/api-speed', 8, DATE_SUB(NOW(), INTERVAL 15 DAY)),
('x6y7z8a', 'dev9', 'Feature: Support for NEFT/RTGS bank transfers', 'feature/bank-transfer', 12, DATE_SUB(NOW(), INTERVAL 16 DAY)),
('b9c0d1e', 'dev16', 'Critical: Cross-site scripting vulnerability found', 'hotfix/xss-fix', 5, DATE_SUB(NOW(), INTERVAL 17 DAY)),
('f2g3h4i', 'dev23', 'Refactor: Update dependencies to latest versions', 'refactor/dependency-update', 28, DATE_SUB(NOW(), INTERVAL 18 DAY)),
('j5k6l7m', 'dev30', 'Feature: Export reports in Excel format', 'feature/excel-export', 7, DATE_SUB(NOW(), INTERVAL 19 DAY));

-- =====================================================
-- Seed Change Requests (Various scenarios)
-- =====================================================
INSERT INTO change_requests (id, commit_id, author_id, risk_level, status, requires_senior_approval, submitted_at) VALUES
-- Pending requests (awaiting manager approval)
('cr-001', 1, 'dev1', 'Medium', 'Pending', FALSE, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('cr-002', 2, 'dev8', 'Critical', 'Pending', TRUE, DATE_SUB(NOW(), INTERVAL 3 HOUR)),
('cr-003', 3, 'dev15', 'High', 'Pending', TRUE, DATE_SUB(NOW(), INTERVAL 4 HOUR)),
('cr-004', 4, 'dev22', 'Medium', 'Pending', FALSE, DATE_SUB(NOW(), INTERVAL 5 HOUR)),
('cr-005', 5, 'dev29', 'Low', 'Pending', FALSE, DATE_SUB(NOW(), INTERVAL 6 HOUR)),
('cr-006', 6, 'dev36', 'High', 'Pending', TRUE, DATE_SUB(NOW(), INTERVAL 7 HOUR)),
('cr-007', 7, 'dev43', 'Low', 'Pending', FALSE, DATE_SUB(NOW(), INTERVAL 8 HOUR)),
('cr-008', 8, 'dev50', 'Critical', 'Pending', TRUE, DATE_SUB(NOW(), INTERVAL 9 HOUR)),
('cr-009', 9, 'dev57', 'Medium', 'Pending', FALSE, DATE_SUB(NOW(), INTERVAL 10 HOUR)),
('cr-010', 10, 'dev64', 'High', 'Pending', TRUE, DATE_SUB(NOW(), INTERVAL 12 HOUR)),

-- Approved by manager, awaiting senior manager approval (High/Critical only)
('cr-011', 11, 'dev3', 'High', 'Awaiting Senior Approval', TRUE, DATE_SUB(NOW(), INTERVAL 28 HOUR)),
('cr-012', 15, 'dev31', 'Critical', 'Awaiting Senior Approval', TRUE, DATE_SUB(NOW(), INTERVAL 52 HOUR)),
('cr-013', 21, 'dev18', 'High', 'Awaiting Senior Approval', TRUE, DATE_SUB(NOW(), INTERVAL 120 HOUR)),

-- Approved requests (both manager and senior manager if required)
('cr-014', 12, 'dev10', 'Low', 'Approved', FALSE, DATE_SUB(NOW(), INTERVAL 32 HOUR)),
('cr-015', 13, 'dev17', 'Medium', 'Approved', FALSE, DATE_SUB(NOW(), INTERVAL 40 HOUR)),
('cr-016', 16, 'dev38', 'Low', 'Approved', FALSE, DATE_SUB(NOW(), INTERVAL 60 HOUR)),
('cr-017', 17, 'dev45', 'Low', 'Approved', FALSE, DATE_SUB(NOW(), INTERVAL 68 HOUR)),
('cr-018', 19, 'dev4', 'High', 'Approved', TRUE, DATE_SUB(NOW(), INTERVAL 96 HOUR)),
('cr-019', 20, 'dev11', 'Medium', 'Approved', FALSE, DATE_SUB(NOW(), INTERVAL 108 HOUR)),

-- Rejected requests
('cr-020', 14, 'dev24', 'Critical', 'Rejected', TRUE, DATE_SUB(NOW(), INTERVAL 48 HOUR)),
('cr-021', 18, 'dev52', 'Medium', 'Rejected', FALSE, DATE_SUB(NOW(), INTERVAL 72 HOUR)),
('cr-022', 22, 'dev25', 'Critical', 'Rejected', TRUE, DATE_SUB(NOW(), INTERVAL 132 HOUR)),

-- Merged requests
('cr-023', 23, 'dev32', 'High', 'Merged', TRUE, DATE_SUB(NOW(), INTERVAL 144 HOUR)),
('cr-024', 24, 'dev39', 'Low', 'Merged', FALSE, DATE_SUB(NOW(), INTERVAL 156 HOUR)),
('cr-025', 25, 'dev46', 'Low', 'Merged', FALSE, DATE_SUB(NOW(), INTERVAL 168 HOUR)),

-- More diverse scenarios
('cr-026', 26, 'dev5', 'Medium', 'Approved', FALSE, DATE_SUB(NOW(), INTERVAL 10 DAY)),
('cr-027', 27, 'dev12', 'Low', 'Approved', FALSE, DATE_SUB(NOW(), INTERVAL 11 DAY)),
('cr-028', 28, 'dev19', 'Medium', 'Approved', FALSE, DATE_SUB(NOW(), INTERVAL 12 DAY)),
('cr-029', 29, 'dev26', 'High', 'Approved', TRUE, DATE_SUB(NOW(), INTERVAL 13 DAY)),
('cr-030', 30, 'dev33', 'Low', 'Rejected', FALSE, DATE_SUB(NOW(), INTERVAL 14 DAY)),
('cr-031', 31, 'dev6', 'High', 'Pending', TRUE, DATE_SUB(NOW(), INTERVAL 5 HOUR)),
('cr-032', 32, 'dev13', 'Critical', 'Pending', TRUE, DATE_SUB(NOW(), INTERVAL 11 HOUR)),
('cr-033', 33, 'dev20', 'Medium', 'Approved', FALSE, DATE_SUB(NOW(), INTERVAL 36 HOUR)),
('cr-034', 34, 'dev27', 'High', 'Awaiting Senior Approval', TRUE, DATE_SUB(NOW(), INTERVAL 44 HOUR)),
('cr-035', 35, 'dev34', 'Low', 'Approved', FALSE, DATE_SUB(NOW(), INTERVAL 56 HOUR));

-- =====================================================
-- Seed Change Request Files
-- =====================================================
INSERT INTO change_request_files (change_request_id, file_path) VALUES
-- cr-001 files (Payment gateway)
('cr-001', 'src/api/payments/upi.ts'),
('cr-001', 'src/api/payments/paytm.ts'),
('cr-001', 'src/components/PaymentForm.tsx'),
('cr-001', 'src/utils/paymentValidator.ts'),
('cr-001', 'tests/payments.test.ts'),

-- cr-002 files (Critical security)
('cr-002', 'src/api/auth/login.ts'),
('cr-002', 'src/middleware/sanitize.ts'),

-- cr-003 files (i18n support)
('cr-003', 'src/i18n/hi.json'),
('cr-003', 'src/i18n/ta.json'),
('cr-003', 'src/i18n/te.json'),
('cr-003', 'src/i18n/provider.ts'),
('cr-003', 'src/components/LanguageSelector.tsx'),
('cr-003', 'src/hooks/useTranslation.ts'),
('cr-003', 'src/utils/i18n.ts'),
('cr-003', 'src/config/languages.ts'),
('cr-003', 'tests/i18n.test.ts'),
('cr-003', 'docs/i18n-guide.md'),
('cr-003', 'package.json'),
('cr-003', 'README.md'),

-- cr-004 files (DB optimization)
('cr-004', 'src/db/connection.ts'),
('cr-004', 'src/db/pool.ts'),
('cr-004', 'src/config/database.ts'),
('cr-004', 'tests/db-performance.test.ts'),

-- cr-005 files (Documentation)
('cr-005', 'docs/api/gst-endpoints.md'),
('cr-005', 'docs/api/gst-examples.md'),
('cr-005', 'docs/api/gst-errors.md'),
('cr-005', 'docs/api/gst-schema.md'),
('cr-005', 'docs/api/gst-testing.md'),
('cr-005', 'package.json'),
('cr-005', 'README.md'),
('cr-005', 'CHANGELOG.md'),

-- cr-006 files (Aadhaar KYC)
('cr-006', 'src/api/kyc/aadhaar.ts'),
('cr-006', 'src/components/AadhaarVerify.tsx'),
('cr-006', 'src/utils/aadhaarValidator.ts'),
('cr-006', 'src/types/aadhaar.ts'),
('cr-006', 'tests/aadhaar.test.ts'),
('cr-006', 'docs/aadhaar-integration.md'),

-- cr-007 files (Timezone fix)
('cr-007', 'src/utils/dateFormatter.ts'),
('cr-007', 'src/config/timezone.ts'),
('cr-007', 'tests/timezone.test.ts'),

-- cr-008 files (Race condition)
('cr-008', 'src/api/booking/tickets.ts'),
('cr-008', 'src/utils/lockManager.ts'),
('cr-008', 'src/middleware/rateLimiter.ts'),
('cr-008', 'src/db/transactions.ts'),
('cr-008', 'tests/concurrency.test.ts'),
('cr-008', 'tests/booking-stress.test.ts'),
('cr-008', 'docs/concurrency-fix.md'),

-- Add files for other change requests (abbreviated for space)
('cr-009', 'src/api/notifications/whatsapp.ts'),
('cr-009', 'src/services/whatsapp.ts'),
('cr-009', 'src/templates/whatsapp-messages.ts'),
('cr-009', 'tests/whatsapp.test.ts'),
('cr-009', 'docs/whatsapp-setup.md'),

('cr-010', 'src/api/search/products.ts'),
('cr-010', 'src/utils/searchOptimizer.ts'),
('cr-010', 'src/db/indexes.sql'),
('cr-010', 'tests/search-performance.test.ts'),

('cr-031', 'src/ui/DarkMode.tsx'),
('cr-031', 'src/styles/themes.ts'),
('cr-031', 'src/hooks/useTheme.ts'),

('cr-032', 'src/api/admin/auth.ts'),
('cr-032', 'src/middleware/adminGuard.ts');

-- =====================================================
-- Seed Approvals
-- =====================================================
INSERT INTO approvals (id, change_request_id, reviewer_id, reviewer_level, action, comment, created_at) VALUES
-- Manager approvals for already approved/rejected requests
('apv-001', 'cr-014', 'mgr2', 2, 'Approved', 'Looks good. Mobile responsive fixes verified on multiple devices.', DATE_SUB(NOW(), INTERVAL 30 HOUR)),
('apv-002', 'cr-015', 'mgr3', 2, 'Approved', 'Razorpay integration tested successfully with test credentials.', DATE_SUB(NOW(), INTERVAL 38 HOUR)),
('apv-003', 'cr-016', 'mgr6', 2, 'Approved', 'Pincode validation working for all Indian postal codes.', DATE_SUB(NOW(), INTERVAL 58 HOUR)),
('apv-004', 'cr-017', 'mgr7', 2, 'Approved', 'Documentation is comprehensive and well-structured.', DATE_SUB(NOW(), INTERVAL 66 HOUR)),
('apv-005', 'cr-019', 'mgr2', 2, 'Approved', 'Redis caching implementation is solid. Performance improvement verified.', DATE_SUB(NOW(), INTERVAL 106 HOUR)),

-- Manager approval followed by senior manager approval for high/critical
('apv-006', 'cr-018', 'mgr1', 2, 'Approved', 'UPI integration with NPCI looks secure. Recommending for senior approval.', DATE_SUB(NOW(), INTERVAL 94 HOUR)),
('apv-007', 'cr-018', 'sm1', 3, 'Approved', 'NPCI integration approved after security audit. Good work by team Alpha.', DATE_SUB(NOW(), INTERVAL 93 HOUR)),

('apv-008', 'cr-023', 'mgr5', 2, 'Approved', 'Microservices architecture well designed. Ready for production.', DATE_SUB(NOW(), INTERVAL 142 HOUR)),
('apv-009', 'cr-023', 'sm1', 3, 'Approved', 'Architecture reviewed and approved. This is a significant improvement.', DATE_SUB(NOW(), INTERVAL 141 HOUR)),

('apv-010', 'cr-029', 'mgr4', 2, 'Approved', 'Voice search in vernacular languages working perfectly.', DATE_SUB(DATE_SUB(NOW(), INTERVAL 13 DAY), INTERVAL 2 HOUR)),
('apv-011', 'cr-029', 'sm1', 3, 'Approved', 'Excellent feature for Indian market. Approved.', DATE_SUB(NOW(), INTERVAL 13 DAY)),

-- Rejections
('apv-012', 'cr-020', 'mgr4', 2, 'Rejected', 'Database migration is too risky without proper backup and rollback plan. Please add comprehensive migration strategy and testing plan before resubmitting.', DATE_SUB(NOW(), INTERVAL 46 HOUR)),

('apv-013', 'cr-021', 'mgr8', 2, 'Rejected', 'GST calculation logic has edge cases for composite tax schemes. Needs more testing with CA team.', DATE_SUB(NOW(), INTERVAL 70 HOUR)),

('apv-014', 'cr-022', 'mgr4', 2, 'Rejected', 'Memory leak fix incomplete. Need to address session cleanup in logout flow as well.', DATE_SUB(NOW(), INTERVAL 130 HOUR)),
('apv-015', 'cr-022', 'sm1', 3, 'Rejected', 'Agree with manager assessment. Needs complete solution before approval.', DATE_SUB(NOW(), INTERVAL 129 HOUR)),

-- Pending approvals (manager level) - awaiting senior approval
('apv-016', 'cr-011', 'mgr1', 2, 'Approved', 'Multi-currency support properly implemented. Forwarding to senior manager.', DATE_SUB(NOW(), INTERVAL 26 HOUR)),

('apv-017', 'cr-012', 'mgr5', 2, 'Approved', 'OTP expiry fix is critical. Recommending immediate senior approval.', DATE_SUB(NOW(), INTERVAL 50 HOUR)),

('apv-018', 'cr-013', 'mgr3', 2, 'Approved', 'IRCTC integration tested extensively. Ready for senior review.', DATE_SUB(NOW(), INTERVAL 118 HOUR)),

('apv-019', 'cr-034', 'mgr4', 2, 'Approved', 'Hindi chatbot responses reviewed. Natural language processing working well.', DATE_SUB(NOW(), INTERVAL 42 HOUR)),

-- Additional approvals
('apv-020', 'cr-024', 'mgr6', 2, 'Approved', 'Festival email templates look great.', DATE_SUB(NOW(), INTERVAL 154 HOUR)),
('apv-021', 'cr-025', 'mgr7', 2, 'Approved', 'Holiday calendar fix verified with 2026 holiday list.', DATE_SUB(NOW(), INTERVAL 166 HOUR)),
('apv-022', 'cr-026', 'mgr1', 2, 'Approved', 'Indian bank support comprehensive.', DATE_SUB(DATE_SUB(NOW(), INTERVAL 10 DAY), INTERVAL 1 HOUR)),
('apv-023', 'cr-027', 'mgr2', 2, 'Approved', 'RBI compliance documentation thorough.', DATE_SUB(DATE_SUB(NOW(), INTERVAL 11 DAY), INTERVAL 1 HOUR)),
('apv-024', 'cr-028', 'mgr3', 2, 'Approved', 'Image optimization significant for slow connections.', DATE_SUB(DATE_SUB(NOW(), INTERVAL 12 DAY), INTERVAL 1 HOUR)),
('apv-025', 'cr-030', 'mgr5', 2, 'Rejected', 'Tax calculation for SEZ needs verification from finance team.', DATE_SUB(DATE_SUB(NOW(), INTERVAL 14 DAY), INTERVAL 1 HOUR)),
('apv-026', 'cr-033', 'mgr3', 2, 'Approved', 'API cleanup looks good. Deprecated endpoints properly documented.', DATE_SUB(NOW(), INTERVAL 34 HOUR)),
('apv-027', 'cr-035', 'mgr5', 2, 'Approved', 'Architecture diagrams helpful for onboarding.', DATE_SUB(NOW(), INTERVAL 54 HOUR));

-- =====================================================
-- Seed Merge Status
-- =====================================================
INSERT INTO merge_status (change_request_id, merged_by, merge_hash, merged_at) VALUES
('cr-023', 'mgr5', 'k8l9m0n1', DATE_SUB(NOW(), INTERVAL 140 HOUR)),
('cr-024', 'mgr6', 'o2p3q4r5', DATE_SUB(NOW(), INTERVAL 152 HOUR)),
('cr-025', 'mgr7', 's6t7u8v9', DATE_SUB(NOW(), INTERVAL 164 HOUR));

-- =====================================================
-- Seed Activity Feed
-- =====================================================
INSERT INTO activity_feed (id, type, author, change_request_id, created_at) VALUES
('act-001', 'submitted', 'aditya.sharma', 'cr-001', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('act-002', 'submitted', 'isha.pandey', 'cr-002', DATE_SUB(NOW(), INTERVAL 3 HOUR)),
('act-003', 'submitted', 'akash.thakur', 'cr-003', DATE_SUB(NOW(), INTERVAL 4 HOUR)),
('act-004', 'submitted', 'ayush.arora', 'cr-004', DATE_SUB(NOW(), INTERVAL 5 HOUR)),
('act-005', 'submitted', 'kritika.shah', 'cr-005', DATE_SUB(NOW(), INTERVAL 6 HOUR)),
('act-006', 'submitted', 'karthik.nambiar', 'cr-006', DATE_SUB(NOW(), INTERVAL 7 HOUR)),
('act-007', 'submitted', 'lakshmi.menon', 'cr-007', DATE_SUB(NOW(), INTERVAL 8 HOUR)),
('act-008', 'submitted', 'hardik.shah', 'cr-008', DATE_SUB(NOW(), INTERVAL 9 HOUR)),
('act-009', 'submitted', 'pankaj.verma', 'cr-009', DATE_SUB(NOW(), INTERVAL 10 HOUR)),
('act-010', 'submitted', 'ravi.shankar', 'cr-010', DATE_SUB(NOW(), INTERVAL 12 HOUR)),
('act-011', 'approved', 'amit.patel', 'cr-011', DATE_SUB(NOW(), INTERVAL 26 HOUR)),
('act-012', 'approved', 'sneha.reddy', 'cr-014', DATE_SUB(NOW(), INTERVAL 30 HOUR)),
('act-013', 'submitted', 'tanvi.bhatt', 'cr-031', DATE_SUB(NOW(), INTERVAL 5 HOUR)),
('act-014', 'submitted', 'swati.chauhan', 'cr-032', DATE_SUB(NOW(), INTERVAL 11 HOUR)),
('act-015', 'approved', 'rahul.joshi', 'cr-012', DATE_SUB(NOW(), INTERVAL 50 HOUR)),
('act-016', 'rejected', 'anjali.mehta', 'cr-020', DATE_SUB(NOW(), INTERVAL 46 HOUR)),
('act-017', 'senior_approved', 'rajesh.kumar', 'cr-018', DATE_SUB(NOW(), INTERVAL 93 HOUR)),
('act-018', 'senior_approved', 'rajesh.kumar', 'cr-023', DATE_SUB(NOW(), INTERVAL 141 HOUR)),
('act-019', 'approved', 'anjali.mehta', 'cr-034', DATE_SUB(NOW(), INTERVAL 42 HOUR)),
('act-020', 'submitted', 'vishal.yadav', 'cr-033', DATE_SUB(NOW(), INTERVAL 36 HOUR));

-- =====================================================
-- Seed Audit Logs
-- =====================================================
INSERT INTO audit_logs (user_id, action, resource_type, resource_id, details, created_at) VALUES
('dev1', 'SUBMIT_CHANGE_REQUEST', 'change_request', 'cr-001', '{"risk_level": "Medium", "files_changed": 5, "team": "TEAM_ALPHA"}', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('dev8', 'SUBMIT_CHANGE_REQUEST', 'change_request', 'cr-002', '{"risk_level": "Critical", "files_changed": 2, "team": "TEAM_BETA"}', DATE_SUB(NOW(), INTERVAL 3 HOUR)),
('mgr2', 'APPROVE_CHANGE_REQUEST', 'change_request', 'cr-014', '{"comment": "Looks good. Mobile responsive fixes verified on multiple devices."}', DATE_SUB(NOW(), INTERVAL 30 HOUR)),
('mgr1', 'APPROVE_CHANGE_REQUEST', 'change_request', 'cr-018', '{"comment": "UPI integration with NPCI looks secure. Recommending for senior approval."}', DATE_SUB(NOW(), INTERVAL 94 HOUR)),
('sm1', 'SENIOR_APPROVE_CHANGE_REQUEST', 'change_request', 'cr-018', '{"comment": "NPCI integration approved after security audit. Good work by team Alpha."}', DATE_SUB(NOW(), INTERVAL 93 HOUR)),
('mgr4', 'REJECT_CHANGE_REQUEST', 'change_request', 'cr-020', '{"comment": "Database migration is too risky without proper backup and rollback plan."}', DATE_SUB(NOW(), INTERVAL 46 HOUR)),
('mgr5', 'MERGE_CHANGE_REQUEST', 'change_request', 'cr-023', '{"merge_hash": "k8l9m0n1"}', DATE_SUB(NOW(), INTERVAL 140 HOUR)),
('dev13', 'SUBMIT_CHANGE_REQUEST', 'change_request', 'cr-032', '{"risk_level": "Critical", "files_changed": 2, "team": "TEAM_GAMMA"}', DATE_SUB(NOW(), INTERVAL 11 HOUR)),
('mgr1', 'APPROVE_CHANGE_REQUEST', 'change_request', 'cr-011', '{"comment": "Multi-currency support properly implemented. Forwarding to senior manager."}', DATE_SUB(NOW(), INTERVAL 26 HOUR)),
('sm1', 'SENIOR_APPROVE_CHANGE_REQUEST', 'change_request', 'cr-023', '{"comment": "Architecture reviewed and approved. This is a significant improvement."}', DATE_SUB(NOW(), INTERVAL 141 HOUR));

-- =====================================================
-- Verification Queries
-- =====================================================
SELECT 'Database seeded successfully!' AS '';
SELECT '=== User Statistics ===' AS '';
SELECT 
    level,
    CASE level 
        WHEN 1 THEN 'Developers'
        WHEN 2 THEN 'Managers'
        WHEN 3 THEN 'Senior Managers'
    END AS role,
    COUNT(*) AS count
FROM users
GROUP BY level
ORDER BY level;

SELECT '\n=== Team Distribution ===' AS '';
SELECT 
    senior_manager_id,
    (SELECT full_name FROM users WHERE id = senior_manager_id) AS senior_manager,
    COUNT(DISTINCT manager_id) AS managers,
    COUNT(CASE WHEN level = 1 THEN 1 END) AS developers
FROM users
WHERE manager_id IS NOT NULL OR level = 2
GROUP BY senior_manager_id;

SELECT '\n=== Change Request Statistics ===' AS '';
SELECT 
    status,
    COUNT(*) AS count,
    COUNT(CASE WHEN requires_senior_approval THEN 1 END) AS requires_senior_approval
FROM change_requests
GROUP BY status;

SELECT '\n=== Recent Pending Requests ===' AS '';
SELECT * FROM pending_requests_view LIMIT 10;

SELECT '\n=== Seed Complete! ===' AS '';
