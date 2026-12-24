-- =============================================================================
-- UNZA COMPUTER SCIENCE SOCIETY (UCS) KNOWLEDGE VAULT — INITIAL SEED DATA
-- Run this in Supabase SQL Editor AFTER running supabase/schema.sql
-- =============================================================================

-- 1. SEED AUTHENTIC UNZA COMPUTING & INFORMATICS COURSES (YEAR 2, 3 & 4)
insert into public.courses (code, title, year_level, term, streams, credits, difficulty, description, prerequisites, exam_tips, lecturer_note, library_shelf_code)
values
  ('CSC 2000', 'Computer Programming & Problem Solving', 2, 'Full Year', array['CS','SE','CSE','CNIS'], 30, 'Foundational',
   'Core imperative and object-oriented programming in Java/Python/C++, modular decomposition, recursion, exception handling, and introductory software design.',
   array['MAT 1100 (1st Year Natural Sciences)'],
   array['Trace loops and recursion by hand—dry-run trace tables are guaranteed marks.', 'Know pass-by-value vs object reference behaviour cleanly before Test 2.', 'Practice writing clean syntax on paper without IDE autocomplete.'],
   'Heavy lab emphasis; complete every Moodle practical before CA cut-off.', 'CS-LIB-Y2-A1'),

  ('CSC 2111', 'Computer Organisation & Architecture', 2, 'Term 1', array['CS','SE','CSE','CNIS'], 15, 'Challenging',
   'Number systems, two''s complement arithmetic, Boolean algebra, combinational & sequential logic, CPU fetch-decode-execute cycle, memory hierarchy, and assembly language.',
   array['MAT 1100'],
   array['Master binary/hex fractional conversions and two''s complement overflow rules early.', 'Draw clear register-transfer tables (PC, MAR, MBR, IR, AC) when simulating fetch-execute.', 'Cache mapping bit-breakdown appears almost every year.'],
   'Work through the 16-bit machine execution simulation labs thoroughly.', 'CS-LIB-Y2-A2'),

  ('CSC 2202', 'Discrete Structures & Mathematical Logic', 2, 'Term 1', array['CS','SE','CSE','CNIS'], 15, 'Challenging',
   'Propositional and predicate logic, proof techniques (induction, contradiction), sets, relations, functions, combinatorics, recurrence relations, and introductory graph theory.',
   array['MAT 1100'],
   array['Always state Base Case, Inductive Hypothesis, and Inductive Step explicitly.', 'Memorize equivalence laws (De Morgan, Absorption, Contrapositive).', 'Practice Pigeonhole Principle and Master Theorem recurrence questions.'],
   'Foundation for Year 3 Algorithms & Complexity—keep these notes!', 'CS-LIB-Y2-A3'),

  ('CSC 2702', 'Database Management Systems', 2, 'Term 2', array['CS','SE','CNIS'], 15, 'Moderate',
   'Relational data model, ER/EER diagramming, relational algebra, SQL DDL/DML queries, functional dependencies, normalization (1NF through BCNF), and introductory transactions.',
   array['CSC 2000'],
   array['Normalization proofs carry heavy weight in final exams.', 'Practice comparing SQLite, PostgreSQL, and MySQL syntax differences from Lab 1.', 'Be fluent in GROUP BY + HAVING vs WHERE and correlated subqueries.'],
   'Directly feeds into CSC 3712 Advanced Databases in 3rd year.', 'CS-LIB-Y2-B1'),

  ('CSC 2912', 'Data Structures & Algorithms', 2, 'Term 2', array['CS','SE','CSE','CNIS'], 15, 'Challenging',
   'Asymptotic analysis (Big-O, Omega, Theta), linked lists, stacks, queues, trees (BST, AVL, Heaps), hash tables, sorting algorithms, and BFS/DFS graph traversal.',
   array['CSC 2000', 'CSC 2202'],
   array['Know time AND space complexity of every sorting algorithm cold.', 'Practice step-by-step AVL tree rotations (LL, RR, LR, RL) and heapify diagrams.', 'Always trace edge cases when writing pseudocode.'],
   'Top bottleneck course in Year 2—attend Wednesday UCS Code Clinics early.', 'CS-LIB-Y2-B2'),

  ('CSC 2401', 'Data Communications & Computer Networks I', 2, 'Term 2', array['CS','CSE','CNIS'], 15, 'Moderate',
   'OSI & TCP/IP protocol stacks, physical transmission media, framing, error detection (CRC, Hamming), MAC protocols, Ethernet switching, and IPv4 subnetting.',
   array['CSC 2111'],
   array['Practice VLSM subnetting until you can compute ranges in 90 seconds.', 'Understand CRC polynomial division and CSMA/CD vs CSMA/CA.'],
   'Pairs well with UNZA Barbara Munyati Cisco Academy CCNA 1 labs.', 'CS-LIB-Y2-B3'),

  ('CSC 3301', 'Programming Languages & Paradigms', 3, 'Term 1', array['CS','SE'], 15, 'Challenging',
   'Language design criteria, syntax & semantics (BNF, EBNF, parse trees), names, bindings & static vs dynamic scoping, type systems, memory management, functional and logic paradigms.',
   array['CSC 2000', 'CSC 2912'],
   array['Distinguish clearly between scope (visibility) and lifetime (storage allocation).', 'Practice lexical vs dynamic scoping trace questions side-by-side.', 'Know mark-and-sweep, reference counting, and generational GC trade-offs.'],
   'Module 1 (Names, Scope, Memory) and BNF derivations are high-yield exam traps.', 'CS-LIB-Y3-A1'),

  ('CSC 3402', 'Operating Systems & Concurrency', 3, 'Term 1', array['CS','SE','CSE','CNIS'], 15, 'Challenging',
   'Process & thread management, CPU scheduling algorithms, synchronization (mutexes, semaphores, monitors), deadlock handling (Banker''s Algorithm), virtual memory, paging, and file systems.',
   array['CSC 2111', 'CSC 2912'],
   array['Draw Gantt charts cleanly for FCFS, SJF, SRTF, and Round Robin.', 'Practice Banker''s Algorithm safety sequence tables and Producer-Consumer semaphores.', 'Page replacement (FIFO, LRU, Optimal) questions show up frequently.'],
   'Lab work in Linux/C POSIX threads makes theory click fast.', 'CS-LIB-Y3-A2'),

  ('CSC 3612', 'Software Engineering & System Design', 3, 'Term 2', array['CS','SE'], 15, 'Moderate',
   'SDLC methodologies (Agile, Scrum, Waterfall), requirements engineering, UML modeling, software architecture & design patterns, verification & validation, testing strategies, and project management.',
   array['CSC 2000', 'CSC 2702'],
   array['Use clean UML notation—distinguish <<include>> vs <<extend>> in Use Case diagrams.', 'Know GoF design patterns with real code examples.', 'Practice equivalence partitioning and boundary value analysis.'],
   'Group SRS document & prototype directly prepare you for 4th-year FYP.', 'CS-LIB-Y3-A3'),

  ('CSC 3712', 'Advanced Database Systems', 3, 'Term 2', array['CS','SE','CNIS'], 15, 'Challenging',
   'Storage internals, B+ trees & hash indexing, query processing & join algorithms, cost-based query optimization (EXPLAIN ANALYZE), concurrency control (2PL, MVCC), crash recovery (ARIES), and NoSQL stores.',
   array['CSC 2702', 'CSC 2912'],
   array['Master B+ tree leftmost-prefix indexing rules and clustering vs secondary index costs.', 'Compare Nested-Loop, Sort-Merge, and Hash Joins with I/O cost formulas.', 'Know EXPLAIN vs EXPLAIN ANALYZE in PostgreSQL.'],
   'PostgreSQL labs and Quiz 2 optimization banks are essential preparation.', 'CS-LIB-Y3-B1'),

  ('CSC 3742', 'Computer Networks & Information Security', 3, 'Term 2', array['CS','CSE','CNIS'], 15, 'Moderate',
   'Routing algorithms (OSPF, BGP, Distance Vector), TCP congestion control, symmetric & asymmetric cryptography (AES, RSA), PKI, TLS/SSL, firewalls, IDS/IPS, and network vulnerability analysis.',
   array['CSC 2401'],
   array['Walk through RSA key generation and modular exponentiation cleanly.', 'Understand TCP slow start, AIMD, fast retransmit, and 3-way handshake transitions.'],
   'Great preparation for UCS CTF challenges and Cisco CyberOps.', 'CS-LIB-Y3-B2'),

  ('CSC 3202', 'Design & Analysis of Algorithms', 3, 'Term 1', array['CS','SE','CSE'], 15, 'Challenging',
   'Divide-and-conquer, greedy algorithms, dynamic programming, shortest paths (Dijkstra, Bellman-Ford, Floyd-Warshall), MST (Kruskal, Prim), backtracking, and NP-completeness reductions.',
   array['CSC 2202', 'CSC 2912'],
   array['Always state the DP recurrence relation, base cases, and table fill order.', 'Know when Dijkstra fails (negative edge weights) and how Bellman-Ford handles cycles.'],
   'Directly overlaps with UCS ICPC / Coding Cup problem sets.', 'CS-LIB-Y3-B3'),

  ('CSC 4004', 'Final Year Research Project (Capstone)', 4, 'Full Year', array['CS','SE','CSE','CNIS'], 30, 'Capstone',
   'Supervised independent research and software/systems engineering capstone: problem formulation, literature review, methodology, prototype implementation, empirical evaluation, dissertation, and viva defense.',
   array['All Year 3 Core Courses'],
   array['Lock in your supervisor and narrow research problem before Week 4 of Term 1.', 'Keep a weekly Git commit log and reproducible evaluation benchmark.', 'Join the July UCS 4th-Year Capstone Defense Rehearsal.'],
   'Exemplary past UNZA dissertations and LaTeX templates are stored in this Vault.', 'CS-LIB-Y4-CAP'),

  ('CSC 4792', 'Data Mining & Warehousing', 4, 'Term 2', array['CS','SE'], 15, 'Challenging',
   'KDD & CRISP-DM workflows, data preprocessing, dimensional modeling (star/snowflake schemas), OLAP, association rules (Apriori, FP-Growth), classification, clustering (K-Means, DBSCAN), and data ethics.',
   array['CSC 3712'],
   array['Practice computing Support, Confidence, and Lift for Apriori itemsets cleanly.', 'Know Confusion Matrix metrics (Precision, Recall, F1, ROC-AUC).', 'Review recorded module walkthroughs and Jupyter notebooks.'],
   'Hands-on Python/Pandas/scikit-learn labs + real Zambian dataset case studies.', 'CS-LIB-Y4-A1'),

  ('CSC 4505', 'Distributed Systems & Cloud Computing', 4, 'Term 2', array['CS','SE','CSE','CNIS'], 15, 'Challenging',
   'Inter-process communication, RPC/gRPC, logical clocks (Lamport, Vector), consensus (Raft, Paxos), CAP theorem, replication, fault tolerance, containers, and cloud-native architectures.',
   array['CSC 3402', 'CSC 3742'],
   array['Trace Lamport and Vector clock timestamps accurately across timelines.', 'Justify CP vs AP architecture choices with concrete systems.'],
   'Strong synergy with modern backend engineering interviews.', 'CS-LIB-Y4-A2'),

  ('CSC 4130', 'Artificial Intelligence & Machine Learning', 4, 'Term 1', array['CS','SE','CSE'], 15, 'Challenging',
   'Informed & uninformed search (A*, minimax, alpha-beta pruning), knowledge representation, Bayesian reasoning, supervised/unsupervised learning, neural networks, and ethical AI deployment.',
   array['CSC 2202', 'CSC 3202'],
   array['Trace A* expansions with f(n) = g(n) + h(n) and verify heuristic admissibility.', 'Practice Alpha-Beta pruning cutoff diagrams and Naive Bayes calculations.'],
   'Popular elective feeding into MSc AI & Data Science research tracks.', 'CS-LIB-Y4-A3'),

  ('CSC 4630', 'Computer Graphics & Visual Computing', 4, 'Term 1', array['CS','SE'], 15, 'Moderate',
   'Rasterization (Bresenham''s line/circle algorithms), 2D/3D affine transformations using homogeneous matrices, viewing & projection pipelines, shading models (Phong, Gouraud), and OpenGL programming.',
   array['CSC 2912'],
   array['Remember matrix multiplication order for composite 2D/3D transformations.', 'Trace Bresenham''s integer decision parameter step-by-step.'],
   'OpenGL practicals clarify the vertex-to-fragment graphics pipeline.', 'CS-LIB-Y4-B1'),

  ('CSC 4642', 'Information Security, Governance & Cyber Forensics', 4, 'Term 2', array['CS','CNIS','CSE'], 15, 'Moderate',
   'Risk assessment, ISO 27001 & Zambian Cyber Security & Cyber Crimes Act compliance, penetration testing methodology, OWASP Top 10, incident response, and digital forensics chain-of-custody.',
   array['CSC 3742'],
   array['Know OWASP Top 10 exploit mechanics AND concrete code-level mitigations.', 'Reference Zambia''s Cyber Security & Data Protection legal frameworks in governance essays.'],
   'Aligned with ICTAZ and ZICTA cybersecurity compliance standards.', 'CS-LIB-Y4-B2'),

  ('CSC 4822', 'Compiler Construction & Formal Languages', 4, 'Term 2', array['CS','SE'], 15, 'Challenging',
   'Lexical analysis (regex to NFA/DFA), context-free grammars, LL(1) & LR(0)/SLR parsing, FIRST/FOLLOW sets, syntax-directed translation, intermediate code generation, and peephole optimization.',
   array['CSC 3301'],
   array['Eliminate left recursion and left-factor grammars before building LL(1) tables.', 'Compute FIRST and FOLLOW sets methodically.'],
   'High-rigour theory course; weekly practice problems are key.', 'CS-LIB-Y4-B3')
on conflict (code) do nothing;

-- 2. SEED INITIAL VERIFIED ACADEMIC PULSE DROPS
insert into public.academic_pulse (title, category, summary, action_label, action_url, deadline, published_by, is_pinned)
values
  ('Term I Launchpad: UCS Knowledge Vault v1.0 & CS Department Library Audit', 'Department Notice',
   'All 2nd, 3rd, and 4th-year Computing & Informatics courses (CS, SE, CSE, CNIS) are now indexed. Submit missing past papers or lecture packs via the Contribute tab for 24-hour verification.',
   'Submit a Resource', '/contribute', 'Ongoing — Term I 2027', 'UCS Academics Coordinator', true),
  ('Weekly Code Challenge #01: Optimize UNZA Exam Timetable Conflict Graph', 'Challenge',
   'Given N courses and M student enrollment overlaps, determine the minimum number of exam time slots and share your GitHub repo before Friday''s clinic.',
   'Explore CSC 2912', '/courses/CSC%202912', 'Friday, 17:00 CAT', 'UCS Academics Coordinator', false),
  ('ICTAZ Student Membership & Barbara Munyati Cisco Academy 2027 Intake', 'Opportunity',
   'Applications open for CCNA 1–3, Cisco CyberOps Associate, and Data Science with Python at the Department of Computing & Informatics.',
   'View Academic Pathways', '/academics', 'January 31, 2027', 'UCS Academics & Executive Desk', false);

-- 3. SEED UPCOMING STUDY CLINICS & DEBATES
insert into public.study_clinics (title, course_code, kind, event_date, time_slot, venue, host_name, description, rsvp_count)
values
  ('Tooling Bootcamp 101: Git, GitHub, Linux CLI & Clean Lab Submissions', 'CSC 2000', 'Study Clinic',
   'Wed, 20 Jan 2027', '15:00 – 16:30 CAT', 'CS Lab 1 / Great East Road Campus',
   'UCS Academics Coordinator & 4th-Year Mentors',
   'Practical hands-on session covering SSH keys, Git branching, Linux terminal essentials, and formatting technical lab reports.', 42),
  ('The Great UCS Tech Debate I: AI Coding Assistants vs CS Fundamentals', null, 'Tech Debate',
   'Fri, 19 Feb 2027', '14:30 – 16:00 CAT', 'New Lecture Theatre (NSLT)',
   'UCS Academics Desk & Faculty Judges',
   'Oxford-style student debate fulfilling UCS Constitution Part 4, Sec 8(iii) with departmental lecturers on the judging panel.', 74),
  ('CSC 3301 & CSC 3712 Deep Dive: Memory Management & PostgreSQL Indexes', 'CSC 3712', 'Exam Bootcamp',
   'Wed, 10 Mar 2027', '15:00 – 17:00 CAT', 'Upper Dining Hall / Lab 2',
   '3rd & 4th Year High Performers',
   'Pre-CA intensive clinic solving real EXPLAIN ANALYZE optimization plans, B+ tree lookups, and lexical vs dynamic scoping.', 63);

-- NOTE: To promote your own account to Academics Coordinator after signing up, run:
-- UPDATE public.profiles SET role = 'academics_coordinator' WHERE email = 'your-email@unza.zm';
