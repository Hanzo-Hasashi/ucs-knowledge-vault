import type {
  AcademicPulseItem,
  Course,
  MaterialRequest,
  StudyClinic,
  VaultMaterial,
} from "./types";

export const SEED_COURSES: Course[] = [
  // ===================== YEAR 2 (CORE FOUNDATIONS) =====================
  {
    id: "c-2000",
    code: "CSC 2000",
    title: "Computer Programming & Problem Solving",
    year_level: 2,
    term: "Full Year",
    streams: ["CS", "SE", "CSE", "CNIS"],
    credits: 30,
    difficulty: "Foundational",
    description:
      "Core imperative and object-oriented programming in Java/Python/C++, modular decomposition, recursion, exception handling, and introductory software design.",
    prerequisites: ["MAT 1100 (1st Year Natural Sciences)"],
    exam_tips: [
      "Trace loops and recursion by hand—dry-run trace tables are guaranteed marks in Term 1 and Final exams.",
      "Know pass-by-value vs object reference behaviour cleanly before Test 2.",
      "Practice writing clean syntax on paper without IDE autocomplete.",
    ],
    lecturer_note: "Heavy lab emphasis; complete every Moodle practical before CA cut-off.",
    library_shelf_code: "CS-LIB-Y2-A1",
  },
  {
    id: "c-2111",
    code: "CSC 2111",
    title: "Computer Organisation & Architecture",
    year_level: 2,
    term: "Term 1",
    streams: ["CS", "SE", "CSE", "CNIS"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "Number systems, two's complement arithmetic, Boolean algebra, combinational & sequential logic, CPU fetch-decode-execute cycle, memory hierarchy, and assembly language.",
    prerequisites: ["MAT 1100"],
    exam_tips: [
      "Master binary/hex fractional conversions and two's complement overflow rules early.",
      "Draw clear register-transfer tables (PC, MAR, MBR, IR, AC) when simulating fetch-execute.",
      "Cache mapping (Direct, Associative, Set-Associative) bit-breakdown appears almost every year.",
    ],
    lecturer_note: "Work through the 16-bit machine execution simulation labs thoroughly.",
    library_shelf_code: "CS-LIB-Y2-A2",
  },
  {
    id: "c-2202",
    code: "CSC 2202",
    title: "Discrete Structures & Mathematical Logic",
    year_level: 2,
    term: "Term 1",
    streams: ["CS", "SE", "CSE", "CNIS"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "Propositional and predicate logic, proof techniques (induction, contradiction), sets, relations, functions, combinatorics, recurrence relations, and introductory graph theory.",
    prerequisites: ["MAT 1100"],
    exam_tips: [
      "Always state your Base Case, Inductive Hypothesis, and Inductive Step explicitly for full marks.",
      "Memorize equivalence laws (De Morgan, Absorption, Contrapositive) for truth-table-free proofs.",
      "Practice Pigeonhole Principle and Master Theorem recurrence questions.",
    ],
    lecturer_note: "Foundation for Year 3 Algorithms & Complexity—keep these notes!",
    library_shelf_code: "CS-LIB-Y2-A3",
  },
  {
    id: "c-2702",
    code: "CSC 2702",
    title: "Database Management Systems",
    year_level: 2,
    term: "Term 2",
    streams: ["CS", "SE", "CNIS"],
    credits: 15,
    difficulty: "Moderate",
    description:
      "Relational data model, ER/EER diagramming, relational algebra, SQL DDL/DML queries, functional dependencies, normalization (1NF through BCNF), and introductory transactions.",
    prerequisites: ["CSC 2000"],
    exam_tips: [
      "Normalization proofs (identifying candidate keys, partial & transitive dependencies) carry heavy weight.",
      "Practice comparing SQLite, PostgreSQL, and MySQL syntax differences from Lab 1.",
      "Be fluent in GROUP BY + HAVING vs WHERE and correlated subqueries.",
    ],
    lecturer_note: "Directly feeds into CSC 3712 Advanced Databases in 3rd year.",
    library_shelf_code: "CS-LIB-Y2-B1",
  },
  {
    id: "c-2912",
    code: "CSC 2912",
    title: "Data Structures & Algorithms",
    year_level: 2,
    term: "Term 2",
    streams: ["CS", "SE", "CSE", "CNIS"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "Asymptotic analysis (Big-O, Omega, Theta), linked lists, stacks, queues, trees (BST, AVL, Heaps), hash tables, sorting algorithms, and BFS/DFS graph traversal.",
    prerequisites: ["CSC 2000", "CSC 2202"],
    exam_tips: [
      "Know time AND space complexity (best, average, worst) of every sorting algorithm cold.",
      "Practice step-by-step AVL tree rotations (LL, RR, LR, RL) and heapify diagrams.",
      "Always trace edge cases (empty list, single node, cycle) when writing pseudocode.",
    ],
    lecturer_note: "Top bottleneck course in Year 2—attend Wednesday UCS Code Clinics early.",
    library_shelf_code: "CS-LIB-Y2-B2",
  },
  {
    id: "c-2401",
    code: "CSC 2401",
    title: "Data Communications & Computer Networks I",
    year_level: 2,
    term: "Term 2",
    streams: ["CS", "CSE", "CNIS"],
    credits: 15,
    difficulty: "Moderate",
    description:
      "OSI & TCP/IP protocol stacks, physical transmission media, framing, error detection (CRC, Hamming), MAC protocols, Ethernet switching, and IPv4 subnetting.",
    prerequisites: ["CSC 2111"],
    exam_tips: [
      "Practice VLSM subnetting until you can compute network, broadcast, and host ranges in 90 seconds.",
      "Understand CRC polynomial division and CSMA/CD vs CSMA/CA.",
    ],
    lecturer_note: "Pairs well with UNZA Barbara Munyati Cisco Academy CCNA 1 labs.",
    library_shelf_code: "CS-LIB-Y2-B3",
  },

  // ===================== YEAR 3 (SYSTEMS & SPECIALISATION) =====================
  {
    id: "c-3301",
    code: "CSC 3301",
    title: "Programming Languages & Paradigms",
    year_level: 3,
    term: "Term 1",
    streams: ["CS", "SE"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "Language design criteria, syntax & semantics (BNF, EBNF, parse trees), names, bindings & static vs dynamic scoping, type systems, memory management (stack/heap/GC), functional and logic paradigms.",
    prerequisites: ["CSC 2000", "CSC 2912"],
    exam_tips: [
      "Distinguish clearly between scope (compile-time visibility) and lifetime (runtime storage allocation).",
      "Practice lexical vs dynamic scoping trace questions side-by-side.",
      "Know mark-and-sweep, reference counting, and generational garbage collection trade-offs.",
    ],
    lecturer_note: "Module 1 (Names, Scope, Memory) and BNF derivations are high-yield exam traps.",
    library_shelf_code: "CS-LIB-Y3-A1",
  },
  {
    id: "c-3402",
    code: "CSC 3402",
    title: "Operating Systems & Concurrency",
    year_level: 3,
    term: "Term 1",
    streams: ["CS", "SE", "CSE", "CNIS"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "Process & thread management, CPU scheduling algorithms, synchronization (mutexes, semaphores, monitors), deadlock handling (Banker's Algorithm), virtual memory, paging, and file systems.",
    prerequisites: ["CSC 2111", "CSC 2912"],
    exam_tips: [
      "Draw Gantt charts cleanly for FCFS, SJF, SRTF, and Round Robin and double-check average waiting time.",
      "Practice Banker's Algorithm safety sequence tables and Producer-Consumer semaphore solutions.",
      "Page replacement (FIFO, LRU, Optimal) Belady's anomaly questions show up frequently.",
    ],
    lecturer_note: "Lab work in Linux/C POSIX threads makes theory click fast.",
    library_shelf_code: "CS-LIB-Y3-A2",
  },
  {
    id: "c-3612",
    code: "CSC 3612",
    title: "Software Engineering & System Design",
    year_level: 3,
    term: "Term 2",
    streams: ["CS", "SE"],
    credits: 15,
    difficulty: "Moderate",
    description:
      "SDLC methodologies (Agile, Scrum, Waterfall), requirements engineering, UML modeling, software architecture & design patterns, verification & validation, testing strategies, and project management.",
    prerequisites: ["CSC 2000", "CSC 2702"],
    exam_tips: [
      "Use clean UML notation—distinguish <<include>> vs <<extend>> in Use Case diagrams.",
      "Know GoF design patterns (Singleton, Factory, Observer, Strategy, MVC) with real code examples.",
      "Practice equivalence partitioning and boundary value analysis for black-box testing.",
    ],
    lecturer_note: "Group SRS document & prototype directly prepare you for 4th-year FYP.",
    library_shelf_code: "CS-LIB-Y3-A3",
  },
  {
    id: "c-3712",
    code: "CSC 3712",
    title: "Advanced Database Systems",
    year_level: 3,
    term: "Term 2",
    streams: ["CS", "SE", "CNIS"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "Storage internals, B+ trees & hash indexing, query processing & join algorithms, cost-based query optimization (EXPLAIN ANALYZE), concurrency control (2PL, MVCC), crash recovery (ARIES), and NoSQL/distributed stores.",
    prerequisites: ["CSC 2702", "CSC 2912"],
    exam_tips: [
      "Master B+ tree leftmost-prefix indexing rules and clustering vs secondary index costs.",
      "Compare Nested-Loop, Block Nested-Loop, Sort-Merge, and Hash Joins with I/O page cost formulas.",
      "Know the difference between EXPLAIN (estimates) and EXPLAIN ANALYZE (actual execution) in PostgreSQL.",
    ],
    lecturer_note: "PostgreSQL labs and Quiz 2 optimization banks are essential preparation.",
    library_shelf_code: "CS-LIB-Y3-B1",
  },
  {
    id: "c-3742",
    code: "CSC 3742",
    title: "Computer Networks & Information Security",
    year_level: 3,
    term: "Term 2",
    streams: ["CS", "CSE", "CNIS"],
    credits: 15,
    difficulty: "Moderate",
    description:
      "Routing algorithms (OSPF, BGP, Distance Vector), TCP congestion control, symmetric & asymmetric cryptography (AES, RSA), PKI, TLS/SSL, firewalls, IDS/IPS, and network vulnerability analysis.",
    prerequisites: ["CSC 2401"],
    exam_tips: [
      "Walk through RSA key generation, encryption, and modular exponentiation cleanly without skipping steps.",
      "Understand TCP slow start, AIMD, fast retransmit, and 3-way handshake state transitions.",
    ],
    lecturer_note: "Great preparation for UCS CTF challenges and Cisco CyberOps.",
    library_shelf_code: "CS-LIB-Y3-B2",
  },
  {
    id: "c-3202",
    code: "CSC 3202",
    title: "Design & Analysis of Algorithms",
    year_level: 3,
    term: "Term 1",
    streams: ["CS", "SE", "CSE"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "Divide-and-conquer, greedy algorithms, dynamic programming, shortest paths (Dijkstra, Bellman-Ford, Floyd-Warshall), MST (Kruskal, Prim), backtracking, and NP-completeness reductions.",
    prerequisites: ["CSC 2202", "CSC 2912"],
    exam_tips: [
      "Always state the DP recurrence relation, base cases, and table fill order before tracing numbers.",
      "Know when Dijkstra fails (negative edge weights) and why Bellman-Ford detects negative cycles.",
    ],
    lecturer_note: "Directly overlaps with UCS ICPC / Coding Cup problem sets.",
    library_shelf_code: "CS-LIB-Y3-B3",
  },

  // ===================== YEAR 4 (HONOURS, AI & CAPSTONE) =====================
  {
    id: "c-4004",
    code: "CSC 4004",
    title: "Final Year Research Project (Capstone)",
    year_level: 4,
    term: "Full Year",
    streams: ["CS", "SE", "CSE", "CNIS"],
    credits: 30,
    difficulty: "Capstone",
    description:
      "Supervised independent research and software/systems engineering capstone: problem formulation, literature review, methodology, prototype implementation, empirical evaluation, dissertation, and viva defense.",
    prerequisites: ["All Year 3 Core Courses"],
    exam_tips: [
      "Lock in your supervisor and narrow research problem before Week 4 of Term 1.",
      "Keep a weekly Git commit log and reproducible evaluation benchmark—external examiners check evidence.",
      "Join the July UCS 4th-Year Capstone Defense Rehearsal to stress-test your slides before the panel.",
    ],
    lecturer_note: "Exemplary past UNZA dissertations and LaTeX templates are stored in this Vault.",
    library_shelf_code: "CS-LIB-Y4-CAP",
  },
  {
    id: "c-4792",
    code: "CSC 4792",
    title: "Data Mining & Warehousing",
    year_level: 4,
    term: "Term 2",
    streams: ["CS", "SE"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "KDD & CRISP-DM workflows, data preprocessing, dimensional modeling (star/snowflake schemas), OLAP, association rules (Apriori, FP-Growth), classification, clustering (K-Means, DBSCAN), and data ethics.",
    prerequisites: ["CSC 3712"],
    exam_tips: [
      "Practice computing Support, Confidence, and Lift for Apriori itemsets cleanly.",
      "Know Confusion Matrix metrics (Precision, Recall, F1, ROC-AUC) and when accuracy misleads on imbalanced datasets.",
      "Review Dr. Lighton Phiri's recorded module walkthroughs and Jupyter notebooks.",
    ],
    lecturer_note: "Hands-on Python/Pandas/scikit-learn labs + real Zambian dataset case studies.",
    library_shelf_code: "CS-LIB-Y4-A1",
  },
  {
    id: "c-4505",
    code: "CSC 4505",
    title: "Distributed Systems & Cloud Computing",
    year_level: 4,
    term: "Term 2",
    streams: ["CS", "SE", "CSE", "CNIS"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "Inter-process communication, RPC/gRPC, logical clocks (Lamport, Vector), consensus (Raft, Paxos), CAP theorem, replication, fault tolerance, containers, and cloud-native architectures.",
    prerequisites: ["CSC 3402", "CSC 3742"],
    exam_tips: [
      "Trace Lamport and Vector clock timestamps accurately across message-passing timeline diagrams.",
      "Be able to justify CP vs AP architecture choices with concrete systems (ZooKeeper vs Cassandra/Dynamo).",
    ],
    lecturer_note: "Strong synergy with modern backend engineering interviews.",
    library_shelf_code: "CS-LIB-Y4-A2",
  },
  {
    id: "c-4130",
    code: "CSC 4130",
    title: "Artificial Intelligence & Machine Learning",
    year_level: 4,
    term: "Term 1",
    streams: ["CS", "SE", "CSE"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "Informed & uninformed search (A*, minimax, alpha-beta pruning), knowledge representation, Bayesian reasoning, supervised/unsupervised learning, neural networks, and ethical AI deployment.",
    prerequisites: ["CSC 2202", "CSC 3202"],
    exam_tips: [
      "Trace A* priority queue expansions with f(n) = g(n) + h(n) and verify heuristic admissibility.",
      "Practice Alpha-Beta pruning cutoff diagrams and Naive Bayes probability calculations.",
    ],
    lecturer_note: "Popular elective feeding into MSc AI & Data Science research tracks.",
    library_shelf_code: "CS-LIB-Y4-A3",
  },
  {
    id: "c-4630",
    code: "CSC 4630",
    title: "Computer Graphics & Visual Computing",
    year_level: 4,
    term: "Term 1",
    streams: ["CS", "SE"],
    credits: 15,
    difficulty: "Moderate",
    description:
      "Rasterization (Bresenham's line/circle algorithms), 2D/3D affine transformations using homogeneous matrices, viewing & projection pipelines, shading models (Phong, Gouraud), and OpenGL programming.",
    prerequisites: ["CSC 2912"],
    exam_tips: [
      "Remember matrix multiplication order for composite 2D/3D transformations (apply right-to-left).",
      "Trace Bresenham's integer decision parameter carefully step-by-step.",
    ],
    lecturer_note: "OpenGL practicals clarify the vertex-to-fragment graphics pipeline.",
    library_shelf_code: "CS-LIB-Y4-B1",
  },
  {
    id: "c-4642",
    code: "CSC 4642",
    title: "Information Security, Governance & Cyber Forensics",
    year_level: 4,
    term: "Term 2",
    streams: ["CS", "CNIS", "CSE"],
    credits: 15,
    difficulty: "Moderate",
    description:
      "Risk assessment, ISO 27001 & Zambian Cyber Security & Cyber Crimes Act compliance, penetration testing methodology, OWASP Top 10, incident response, and digital forensics chain-of-custody.",
    prerequisites: ["CSC 3742"],
    exam_tips: [
      "Know OWASP Top 10 exploit mechanics AND concrete code-level mitigations (parameterized queries, CSP, CSRF tokens).",
      "Reference Zambia's Cyber Security & Data Protection legal frameworks in governance essays.",
    ],
    lecturer_note: "Aligned with ICTAZ and ZICTA cybersecurity compliance standards.",
    library_shelf_code: "CS-LIB-Y4-B2",
  },
  {
    id: "c-4822",
    code: "CSC 4822",
    title: "Compiler Construction & Formal Languages",
    year_level: 4,
    term: "Term 2",
    streams: ["CS", "SE"],
    credits: 15,
    difficulty: "Challenging",
    description:
      "Lexical analysis (regex to NFA/DFA), context-free grammars, LL(1) & LR(0)/SLR parsing, FIRST/FOLLOW sets, syntax-directed translation, intermediate code generation, and peephole optimization.",
    prerequisites: ["CSC 3301"],
    exam_tips: [
      "Eliminate left recursion and left-factor grammars before constructing LL(1) parsing tables.",
      "Compute FIRST and FOLLOW sets methodically—one missed epsilon breaks the entire parse table.",
    ],
    lecturer_note: "High-rigour theory course; weekly practice problems are key.",
    library_shelf_code: "CS-LIB-Y4-B3",
  },
];

export const SEED_MATERIALS: VaultMaterial[] = [
  // ===================== YEAR 2 MATERIALS =====================
  {
    id: "mat-2111-exam",
    course_code: "CSC 2111",
    title: "Computer Organisation & Architecture — Final & Deferred Past Paper Pack",
    year_level: 2,
    academic_year: "2024/2025",
    term: "Term 1",
    category: "Past Paper",
    exam_type: "Final Examination",
    description:
      "Compiled UNZA CSC 2111 final and deferred exam questions covering Two's Complement arithmetic, Boolean K-Map minimization, 16-bit fetch-decode-execute trace tables, and set-associative cache design.",
    study_preview: `THE UNIVERSITY OF ZAMBIA — DEPARTMENT OF COMPUTING AND INFORMATICS
CSC 2111: COMPUTER ORGANISATION & ARCHITECTURE — REVISION EXTRACT

SECTION A (COMPULSORY — 40 MARKS)
Q1. Number Systems & Fixed-Point Representation
  (a) Convert 219.8125 (base 10) to binary and hexadecimal using positional weights. [6 marks]
  (b) Using 8-bit Two's Complement, evaluate (-47) + (-95) and explain how the ALU detects overflow. [6 marks]
  (c) Represent -13.625 in IEEE 754 Single-Precision (32-bit) floating-point format. [8 marks]

Q2. Fetch-Decode-Execute Cycle Simulation
  Given a 16-bit hypothetical CPU (4-bit opcode, 12-bit address):
    0001 = Load AC from memory | 0010 = Store AC to memory | 0101 = Add to AC from memory
  Trace PC, IR, MAR, MBR, and AC across 3 full instruction cycles starting at PC = 0x300. [20 marks]

SECTION B — MEMORY HIERARCHY & DIGITAL LOGIC
Q3. A byte-addressable system has 64 MB main memory and a 64 KB 4-way set-associative cache with 32-byte blocks.
  Compute: (i) Total address bits, (ii) Byte offset bits, (iii) Set index bits, (iv) Tag bits. [15 marks]
  Tip: 64 MB = 2^26 => 26-bit address | Block = 32B = 2^5 (5 offset bits) | Lines = 64KB/32B = 2048 | Sets = 2048/4 = 512 = 2^9 (9 index bits) | Tag = 26 - 9 - 5 = 12 bits.`,
    file_name: "CSC2111_2024_2025_Final_PastPaper_Pack.pdf",
    file_size: "1.4 MB",
    file_type: "application/pdf",
    streams: ["CS", "SE", "CSE", "CNIS"],
    uploader_name: "UCS Academics Coordinator",
    status: "approved",
    is_verified: true,
    downloads: 184,
    created_at: "2026-12-18T09:00:00Z",
  },
  {
    id: "mat-2912-cheat",
    course_code: "CSC 2912",
    title: "Data Structures & Algorithms — Complete Big-O & Tree Rotations Cheat Sheet",
    year_level: 2,
    academic_year: "2025/2026",
    term: "Term 2",
    category: "Cheat Sheet",
    exam_type: "Final Examination",
    description:
      "One-page high-density reference covering sorting complexities, AVL rotation triggers, Binary Heap array indexing, Hash collision resolution, and BFS/DFS pseudocode.",
    study_preview: `CSC 2912 — EXAM QUICK-REFERENCE SHEET (UCS KNOWLEDGE VAULT)

1. SORTING COMPLEXITY MATRIX
| Algorithm      | Best       | Average    | Worst      | Space  | Stable? |
|----------------|------------|------------|------------|--------|---------|
| Insertion Sort | O(n)       | O(n^2)     | O(n^2)     | O(1)   | Yes     |
| Merge Sort     | O(n log n) | O(n log n) | O(n log n) | O(n)   | Yes     |
| Quick Sort     | O(n log n) | O(n log n) | O(n^2)     | O(logn)| No      |
| Heap Sort      | O(n log n) | O(n log n) | O(n log n) | O(1)   | No      |
| Counting Sort  | O(n + k)   | O(n + k)   | O(n + k)   | O(k)   | Yes     |

2. AVL TREE ROTATIONS (Balance Factor = height(L) - height(R))
- BF > +1 & inserted in Left-Left   => Single Right Rotation
- BF < -1 & inserted in Right-Right => Single Left Rotation
- BF > +1 & inserted in Left-Right  => Left Rotation on Left child, then Right Rotation
- BF < -1 & inserted in Right-Left  => Right Rotation on Right child, then Left Rotation

3. BINARY HEAP (0-indexed array)
- Parent(i) = floor((i - 1) / 2) | Left(i) = 2i + 1 | Right(i) = 2i + 2
- Build-Heap runs in O(n) tight bound (NOT O(n log n))!`,
    file_name: "CSC2912_DSA_Master_CheatSheet.pdf",
    file_size: "620 KB",
    file_type: "application/pdf",
    streams: ["CS", "SE", "CSE", "CNIS"],
    uploader_name: "UCS Academics Coordinator",
    status: "approved",
    is_verified: true,
    downloads: 249,
    created_at: "2026-12-19T11:30:00Z",
  },
  {
    id: "mat-2702-lab",
    course_code: "CSC 2702",
    title: "Lab 1 Guide: SQLite vs PostgreSQL vs MySQL + Normalization Walkthrough",
    year_level: 2,
    academic_year: "2025/2026",
    term: "Term 2",
    category: "Lab Manual",
    exam_type: "Lab Assessment",
    description:
      "Step-by-step DBMS setup comparison guide alongside worked 1NF -> 2NF -> 3NF -> BCNF decomposition examples tailored to UNZA CSC 2702 labs and tests.",
    study_preview: `CSC 2702 — DATABASE MANAGEMENT SYSTEMS LAB & NORMALIZATION GUIDE

PART A: DBMS COMPARISON CHECKLIST (SQLite / PostgreSQL / MySQL)
- Auto-increment keys: INTEGER PRIMARY KEY (SQLite) | SERIAL / GENERATED ALWAYS AS IDENTITY (Postgres) | INT AUTO_INCREMENT (MySQL)
- Strict typing: PostgreSQL enforces strict types & rich constraints; SQLite uses dynamic type affinity.
- Case-insensitive search: ILIKE in PostgreSQL vs LIKE (collation dependent) in MySQL/SQLite.

PART B: 3-STEP NORMALIZATION EXAM RECIPE
1. 1NF: Eliminate repeating groups and multi-valued attributes; every cell atomic.
2. 2NF: In 1NF AND no non-prime attribute partially depends on part of a composite candidate key.
3. 3NF: In 2NF AND no transitive dependency (Non-Key -> Non-Key). Every FD X -> A has X superkey OR A prime.
4. BCNF: For every non-trivial FD X -> A, X MUST be a superkey.`,
    file_name: "CSC2702_DBMS_Lab1_And_Normalization.pdf",
    file_size: "890 KB",
    file_type: "application/pdf",
    streams: ["CS", "SE", "CNIS"],
    uploader_name: "Year 2 Class Rep Council",
    status: "approved",
    is_verified: true,
    downloads: 162,
    created_at: "2026-12-16T14:20:00Z",
  },
  {
    id: "mat-2202-notes",
    course_code: "CSC 2202",
    title: "Discrete Structures — Proof Templates (Induction, Contradiction & Graph Theory)",
    year_level: 2,
    academic_year: "2025/2026",
    term: "Term 1",
    category: "Lecture Notes",
    exam_type: "Test 1",
    description:
      "Structured proof blueprints with worked UNZA tutorial solutions on strong induction, equivalence relations, Pigeonhole Principle, and Euler/Hamilton paths.",
    study_preview: `CSC 2202 — MATHEMATICAL INDUCTION & PROOF BLUEPRINTS

STRONG INDUCTION TEMPLATE
1. Predicate: Let P(n) be the statement "...".
2. Base Case(s): Verify P(n0) (and P(n0+1) if recurrence looks back 2 steps).
3. Inductive Hypothesis: Assume P(k) holds for ALL integers n0 <= k <= m.
4. Inductive Step: Prove P(m+1) using P(k) for earlier k <= m.
5. Conclusion: By Strong Mathematical Induction, P(n) holds for all n >= n0.

GRAPH THEORY QUICK FACTS
- Handshaking Lemma: Sum of degrees = 2|E| (number of odd-degree vertices is always even).
- Euler Circuit exists iff graph is connected and EVERY vertex has EVEN degree.
- Planar Graph Formula (Euler): V - E + F = 2 (for connected planar graphs).`,
    file_name: "CSC2202_Proof_Templates_And_Tutorials.pdf",
    file_size: "1.1 MB",
    file_type: "application/pdf",
    streams: ["CS", "SE", "CSE", "CNIS"],
    uploader_name: "UCS Peer Tutors",
    status: "approved",
    is_verified: true,
    downloads: 138,
    created_at: "2026-12-15T10:10:00Z",
  },

  // ===================== YEAR 3 MATERIALS =====================
  {
    id: "mat-3301-deepdive",
    course_code: "CSC 3301",
    title: "Programming Languages & Paradigms — Scoping, Binding & Memory Management Deep Dive",
    year_level: 3,
    academic_year: "2025/2026",
    term: "Term 1",
    category: "Lecture Notes",
    exam_type: "Mid-Year Exam",
    description:
      "Comprehensive study guide covering static vs dynamic scoping, closures, referencing environments, stack vs heap segments, RAII, and garbage collection algorithms with exam trap tables.",
    study_preview: `CSC 3301: PROGRAMMING LANGUAGES & PARADIGMS — MODULE 1 DEEP DIVE

1. SCOPE vs LIFETIME (Classic Exam Trap!)
- Scope: The region of program text where a name is visible (compile-time/lexical property).
- Lifetime: The time interval during execution when memory is allocated to a variable (runtime property).
- Example: A C 'static' local variable inside tick() has FUNCTION scope, but STATIC lifetime (persists across calls).

2. LEXICAL (STATIC) vs DYNAMIC SCOPING
- Lexical Scoping: Free variables resolve by walking enclosing lexical blocks at definition time (Python, JS, Java, C, Rust).
- Dynamic Scoping: Free variables resolve by walking the live runtime call stack (older Lisp, Bash).

3. MEMORY REGIONS & GARBAGE COLLECTION
- Code/Text (read-only instructions) | Static/Global | Stack (LIFO activation records, O(1) push/pop) | Heap (dynamic).
- Reference Counting: Immediate reclamation, FAILS on cyclic references without cycle detector.
- Mark-and-Sweep: Handles cycles cleanly, causes stop-the-world pause and fragmentation unless compacted.
- Generational GC: Exploits Weak Generational Hypothesis (most objects die young).`,
    file_name: "CSC3301_Module1_Scoping_And_Memory_DeepDive.pdf",
    file_size: "1.7 MB",
    file_type: "application/pdf",
    streams: ["CS", "SE"],
    uploader_name: "UCS Academics Coordinator",
    status: "approved",
    is_verified: true,
    downloads: 217,
    created_at: "2026-12-20T08:45:00Z",
  },
  {
    id: "mat-3712-solutions",
    course_code: "CSC 3712",
    title: "Advanced Databases — Indexing, Query Processing & Optimization Solutions Bank",
    year_level: 3,
    academic_year: "2025/2026",
    term: "Term 2",
    category: "Marking Scheme",
    exam_type: "Test 2",
    description:
      "Verified explanations for B+ Tree clustering vs secondary indexes, leftmost-prefix composite indexes, Hash/Sort-Merge/Nested-Loop join costs, and PostgreSQL EXPLAIN ANALYZE.",
    study_preview: `CSC 3712: ADVANCED DATABASES — INDEXING & QUERY OPTIMIZATION SOLUTIONS

1. CLUSTERING INDEX PROPERTY
- A clustering index on column c means data rows on disk are physically ordered by c.
- Consequence: A table can have AT MOST ONE clustering index; range scans read contiguous pages.

2. COMPOSITE B+ TREE LEFTMOST-PREFIX RULE
- Given index ON orders(a, b, c):
  * WHERE a = 5 AND b > 10        => Uses index on (a, b) cleanly.
  * WHERE b = 10 AND c = 20       => Cannot use leftmost prefix (skips 'a') — likely Seq Scan.
  * Index-Only Scan: Succeeds when all SELECT columns are in index AND visibility map marks heap page all-visible.

3. JOIN ALGORITHMS & COST-BASED OPTIMIZER
- Hash Join excels on equi-joins with large unsorted tables; build hash table on SMALLER input to avoid disk spill.
- EXPLAIN prints planner cost estimates only; EXPLAIN ANALYZE executes the query and reports actual row counts & timing.`,
    file_name: "CSC3712_Indexing_Optimization_Solutions.pdf",
    file_size: "1.3 MB",
    file_type: "application/pdf",
    streams: ["CS", "SE", "CNIS"],
    uploader_name: "UCS Academics Coordinator",
    status: "approved",
    is_verified: true,
    downloads: 294,
    created_at: "2026-12-21T16:00:00Z",
  },
  {
    id: "mat-3402-exam",
    course_code: "CSC 3402",
    title: "Operating Systems — 2023 & 2024 Final Examination Papers + Banker's Algorithm Drill",
    year_level: 3,
    academic_year: "2024/2025",
    term: "Term 1",
    category: "Past Paper",
    exam_type: "Final Examination",
    description:
      "Authentic UNZA Operating Systems past exams featuring CPU scheduling Gantt problems, Producer-Consumer semaphore synchronization, Banker's deadlock avoidance, and LRU paging.",
    study_preview: `CSC 3402: OPERATING SYSTEMS — PAST PAPER HIGHLIGHTS & WORKED DRILL

Q1. CPU Scheduling (20 Marks)
  Processes: P1(AT=0, BT=7), P2(AT=2, BT=4), P3(AT=4, BT=1), P4(AT=5, BT=4).
  Compare Preemptive SJF (SRTF) vs Round Robin (Quantum = 2).
  Compute Turnaround Time (CT - AT) and Waiting Time (TAT - BT) for each process.

Q2. Deadlock Avoidance — Banker's Algorithm (20 Marks)
  Need[i][j] = Max[i][j] - Allocation[i][j].
  Safety Check: Find unfinished process Pi where Need[i] <= Work.
  Release Work = Work + Allocation[i], mark Finish[i] = true, repeat until all true => Safe Sequence found!

Q3. Virtual Memory Paging (15 Marks)
  Reference string: 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2 with 3 frames.
  Compare page faults under FIFO (15 faults), Optimal (9 faults), and LRU (12 faults).`,
    file_name: "CSC3402_2023_2024_FinalExams_And_Drill.pdf",
    file_size: "2.1 MB",
    file_type: "application/pdf",
    streams: ["CS", "SE", "CSE", "CNIS"],
    uploader_name: "Year 3 Class Rep Council",
    status: "approved",
    is_verified: true,
    downloads: 205,
    created_at: "2026-12-17T13:15:00Z",
  },
  {
    id: "mat-3612-guide",
    course_code: "CSC 3612",
    title: "Software Engineering — IEEE SRS Template, UML Diagrams & Design Patterns Pack",
    year_level: 3,
    academic_year: "2025/2026",
    term: "Term 2",
    category: "Lab Manual",
    exam_type: "Coursework",
    description:
      "Production-grade IEEE 830 SRS document template plus UML Class/Sequence/Use-Case diagram examples and GoF pattern comparisons for CSC 3612 projects and exams.",
    study_preview: `CSC 3612 — SOFTWARE ENGINEERING PROJECT & EXAM TOOLKIT

IEEE 830 SRS STRUCTURE
1. Introduction (Purpose, Scope, Definitions, References)
2. Overall Description (Product Perspective, User Classes, Constraints, Assumptions)
3. Specific Requirements:
   - Functional Requirements (FR-01, FR-02... testable & unambiguous)
   - Non-Functional Requirements (Performance latency, Availability %, Security/RBAC, Usability)
4. System Models (Context Diagram, Use Case, ER Diagram, Sequence Diagrams)

HIGH-YIELD DESIGN PATTERNS
- Creational: Singleton, Factory Method, Builder
- Structural: Adapter, Facade, Decorator
- Behavioral: Observer (event pub/sub), Strategy (swappable algorithms), State`,
    file_name: "CSC3612_SRS_Template_UML_Patterns.pdf",
    file_size: "1.5 MB",
    file_type: "application/pdf",
    streams: ["CS", "SE"],
    uploader_name: "UCS Academics Coordinator",
    status: "approved",
    is_verified: true,
    downloads: 171,
    created_at: "2026-12-14T10:00:00Z",
  },

  // ===================== YEAR 4 MATERIALS =====================
  {
    id: "mat-4792-notes",
    course_code: "CSC 4792",
    title: "Data Mining & Warehousing — CRISP-DM, Apriori, Evaluation Metrics & Ethics Pack",
    year_level: 4,
    academic_year: "2025/2026",
    term: "Term 2",
    category: "Lecture Notes",
    exam_type: "Final Examination",
    description:
      "Complete revision dossier aligned to UNZA CSC 4792 lectures: KDD vs CRISP-DM, Star vs Snowflake schemas, Apriori itemset pruning, K-Means vs DBSCAN, and ethical data governance.",
    study_preview: `CSC 4792: DATA MINING & WAREHOUSING — COMPLETE REVISION DOSSIER

1. CRISP-DM 6 PHASES
  Business Understanding -> Data Understanding -> Data Preparation -> Modeling -> Evaluation -> Deployment.

2. ASSOCIATION RULE MINING (APRIORI)
  - Support(A -> B)    = P(A union B) = count(A union B) / N
  - Confidence(A -> B) = P(B | A) = Support(A union B) / Support(A)
  - Lift(A -> B)       = Confidence(A -> B) / Support(B)  [Lift > 1 implies positive correlation]
  - Anti-Monotonicity (Apriori Principle): If an itemset is infrequent, ALL its supersets are infrequent.

3. CLASSIFICATION METRICS (Imbalanced Medical / Fraud Data)
  - Precision = TP / (TP + FP) | Recall = TP / (TP + FN)
  - F1 = 2 * (Precision * Recall) / (Precision + Recall)
  - Always inspect Precision-Recall & F1 rather than raw Accuracy when minority class < 5%.`,
    file_name: "CSC4792_DataMining_Revision_Dossier.pdf",
    file_size: "2.4 MB",
    file_type: "application/pdf",
    streams: ["CS", "SE"],
    uploader_name: "UCS Academics Coordinator",
    status: "approved",
    is_verified: true,
    downloads: 193,
    created_at: "2026-12-22T09:15:00Z",
  },
  {
    id: "mat-4004-capstone",
    course_code: "CSC 4004",
    title: "UNZA 4th-Year Final Year Project (FYP) Dissertation & Defense Playbook",
    year_level: 4,
    academic_year: "2026/2027",
    term: "Full Year",
    category: "Project Report",
    exam_type: "Coursework",
    description:
      "Official UCS guide to acing CSC 4004: Proposal structure, LaTeX dissertation template outline, literature matrix method, ethics clearance checklist, and Viva Defense slide blueprint.",
    study_preview: `CSC 4004: UNZA FINAL YEAR PROJECT — PROPOSAL TO VIVA PLAYBOOK

1. WINNING PROPOSAL CHECKLIST (Chapters 1–3)
  - Specific, measurable Zambian/technical problem statement (avoid vague "build a website" scopes).
  - 3–4 crisp Research Objectives mapped 1-to-1 to Research Questions and Evaluation Metrics.
  - Literature Review Matrix comparing 15–25 peer-reviewed papers (IEEE, ACM, Springer, Zambia ETD).

2. VIVA DEFENSE 10-SLIDE STRUCTURE (15 MINUTES)
  1. Title, Problem & Motivation (2 min)
  2. Gap in Existing Systems (1.5 min)
  3. Objectives & System Architecture Diagram (2.5 min)
  4. Live Demo / Recorded Fallback Video (4 min)
  5. Quantitative Evaluation Results (Accuracy, Latency, SUS Usability Score) (3 min)
  6. Limitations, Future Work & Conclusion (2 min)`,
    file_name: "CSC4004_UNZA_FYP_Capstone_Playbook.pdf",
    file_size: "1.9 MB",
    file_type: "application/pdf",
    streams: ["CS", "SE", "CSE", "CNIS"],
    uploader_name: "UCS Academics Coordinator",
    status: "approved",
    is_verified: true,
    downloads: 312,
    created_at: "2026-12-22T12:00:00Z",
  },
  {
    id: "mat-4505-exam",
    course_code: "CSC 4505",
    title: "Distributed Systems — Consensus (Raft/Paxos), Vector Clocks & CAP Exam Pack",
    year_level: 4,
    academic_year: "2024/2025",
    term: "Term 2",
    category: "Past Paper",
    exam_type: "Final Examination",
    description:
      "2024 Final Exam questions and worked commentary covering Lamport/Vector clocks, Raft leader election, Two-Phase Commit blocking failure modes, and CAP theorem trade-offs.",
    study_preview: `CSC 4505: DISTRIBUTED SYSTEMS — EXAM QUESTIONS & COMMENTARY

Q1. Logical Clocks & Causality
  Given 3 processes P1, P2, P3 exchanging 6 asynchronous messages:
  (a) Assign Lamport timestamps to every event. Show why L(a) < L(b) does NOT imply a -> b.
  (b) Assign Vector timestamps V(e) and identify two concurrent events (neither V(a) < V(b) nor V(b) < V(a)).

Q2. Consensus & Fault Tolerance
  - Explain why Two-Phase Commit (2PC) is a blocking protocol if the Coordinator crashes after participants vote YES.
  - In Raft, how do Term numbers and Log Matching ensure safety during a network partition?

Q3. CAP Theorem
  - Under a network partition (P), a distributed bank ledger chooses Consistency (CP) over Availability (AP), whereas a social feed or DNS cache favors Availability + Eventual Consistency (AP).`,
    file_name: "CSC4505_Distributed_Systems_2024_Exam.pdf",
    file_size: "1.2 MB",
    file_type: "application/pdf",
    streams: ["CS", "SE", "CSE", "CNIS"],
    uploader_name: "Year 4 Class Rep Council",
    status: "approved",
    is_verified: true,
    downloads: 147,
    created_at: "2026-12-19T17:40:00Z",
  },
  {
    id: "mat-4642-cheat",
    course_code: "CSC 4642",
    title: "Cybersecurity, OWASP Top 10 & Zambia Cyber Law Quick Reference",
    year_level: 4,
    academic_year: "2025/2026",
    term: "Term 2",
    category: "Cheat Sheet",
    exam_type: "Final Examination",
    description:
      "Concise exam & CTF handbook summarizing OWASP Top 10 exploits and mitigations, NIST Incident Response lifecycle, digital forensics chain-of-custody, and Zambian ICTAZ/ZICTA compliance.",
    study_preview: `CSC 4642: INFOSEC, GOVERNANCE & CYBER FORENSICS — REVISION SHEET

1. OWASP TOP 10 CRITICAL FIXES
- Broken Access Control => Enforce server-side RBAC & Supabase RLS on every row/endpoint.
- Injection (SQLi/Cmd)  => Parameterized prepared statements + strict input schema validation (Zod).
- XSS                   => Contextual output encoding + strict Content-Security-Policy (CSP).
- Cryptographic Failures=> TLS 1.3 in transit, AES-256-GCM at rest, Argon2id/bcrypt for passwords.

2. DIGITAL FORENSICS ORDER OF VOLATILITY (RFC 3227)
  CPU Registers/Cache -> RAM (volatile memory) -> Network State/Processes -> Disk Storage -> Remote Logs/Backups.
  Always compute SHA-256 hash of forensic image immediately to preserve Chain of Custody.`,
    file_name: "CSC4642_OWASP_Forensics_ZambiaLaw_Sheet.pdf",
    file_size: "780 KB",
    file_type: "application/pdf",
    streams: ["CS", "CNIS", "CSE"],
    uploader_name: "UCS Cyber/CTF Squad",
    status: "approved",
    is_verified: true,
    downloads: 129,
    created_at: "2026-12-20T15:10:00Z",
  },
  {
    id: "mat-4130-notes",
    course_code: "CSC 4130",
    title: "Artificial Intelligence — A* Search, Alpha-Beta Pruning & Backprop Worked Examples",
    year_level: 4,
    academic_year: "2025/2026",
    term: "Term 1",
    category: "Marking Scheme",
    exam_type: "Mid-Year Exam",
    description:
      "Fully worked step-by-step derivations of A* graph search, Alpha-Beta game tree pruning, Naive Bayes classification, and gradient descent weight updates.",
    study_preview: `CSC 4130: ARTIFICIAL INTELLIGENCE — WORKED EXAM DERIVATIONS

1. A* SEARCH OPTIMALITY CONDITIONS
- Evaluation: f(n) = g(n) + h(n)
- Admissible heuristic: 0 <= h(n) <= h*(n) (never overestimates true cost to goal) -> Optimal for Tree Search.
- Consistent (Monotonic): h(n) <= c(n, n') + h(n') -> Optimal for Graph Search (no re-expansion needed).

2. ALPHA-BETA PRUNING RULE
- Alpha = best (highest) value MAX can guarantee along the path so far (init -infinity).
- Beta  = best (lowest) value MIN can guarantee along the path so far (init +infinity).
- PRUNE remaining children immediately whenever alpha >= beta!`,
    file_name: "CSC4130_AI_Worked_Derivations.pdf",
    file_size: "1.6 MB",
    file_type: "application/pdf",
    streams: ["CS", "SE", "CSE"],
    uploader_name: "UCS Academics Coordinator",
    status: "approved",
    is_verified: true,
    downloads: 156,
    created_at: "2026-12-18T14:00:00Z",
  },
  {
    id: "mat-pending-demo",
    course_code: "CSC 2912",
    title: "2025 Term 2 Lab 4 — Graph BFS & Shortest Path Starter Solutions",
    year_level: 2,
    academic_year: "2025/2026",
    term: "Term 2",
    category: "Lab Manual",
    exam_type: "Lab Assessment",
    description:
      "Student-submitted Python & Java adjacency list implementations for BFS shortest path in unweighted graphs. Awaiting Academics Coordinator verification.",
    study_preview: `PENDING VERIFICATION — CSC 2912 LAB 4 BFS SHORTEST PATH
Submitted by Year 2 student for UCS Knowledge Vault moderation queue.`,
    file_name: "CSC2912_Lab4_BFS_Solutions.pdf",
    file_size: "410 KB",
    file_type: "application/pdf",
    streams: ["CS", "SE", "CSE", "CNIS"],
    uploader_name: "Chanda Mulenga (2nd Year CS)",
    status: "pending",
    is_verified: false,
    downloads: 0,
    created_at: "2026-12-23T18:30:00Z",
  },
];

export const SEED_PULSE: AcademicPulseItem[] = [
  {
    id: "pulse-1",
    title: "Term I Launchpad: UCS Knowledge Vault v1.0 & CS Department Library Audit",
    category: "Department Notice",
    summary:
      "All 2nd, 3rd, and 4th-year Computing & Informatics courses (CS, SE, CSE, CNIS) are now indexed. Submit missing past papers or lecture packs via the Contribute tab for 24-hour verification.",
    action_label: "Submit a Resource",
    action_url: "/contribute",
    deadline: "Ongoing — Term I 2027",
    published_by: "UCS Academics Coordinator",
    is_pinned: true,
    created_at: "2026-12-23T08:00:00Z",
  },
  {
    id: "pulse-2",
    title: "Weekly Code Challenge #01: Optimize UNZA Exam Timetable Conflict Graph",
    category: "Challenge",
    summary:
      "Given N courses and M student enrollment overlaps, determine the minimum number of exam time slots (Graph Coloring heuristic) and submit your GitHub repo before Friday's clinic.",
    action_label: "Explore CSC 2912 / 3202",
    action_url: "/courses/CSC%202912",
    deadline: "Friday, 17:00 CAT",
    published_by: "UCS Academics Coordinator",
    is_pinned: false,
    created_at: "2026-12-22T07:30:00Z",
  },
  {
    id: "pulse-3",
    title: "ICTAZ Student Membership & Barbara Munyati Cisco Academy 2027 Intake",
    category: "Opportunity",
    summary:
      "Applications open for CCNA 1–3, Cisco CyberOps Associate, and Data Science with Python at the Department of Computing & Informatics (installment plan available for UNZA students).",
    action_label: "View Academic Pathways",
    action_url: "/academics",
    deadline: "January 31, 2027",
    published_by: "UCS Academics & Executive Desk",
    is_pinned: false,
    created_at: "2026-12-21T10:00:00Z",
  },
  {
    id: "pulse-4",
    title: "Great UCS Tech Debate I — Call for Student Speakers",
    category: "Debate",
    summary:
      "Motion: 'AI Coding Assistants Are Weakening Computer Science Fundamentals in Zambian Universities.' Sign up through your Class Rep to debate for Proposition or Opposition.",
    action_label: "View Debate Schedule",
    action_url: "/academics#clinics",
    deadline: "February 12, 2027",
    published_by: "UCS Academics Coordinator",
    is_pinned: false,
    created_at: "2026-12-20T12:00:00Z",
  },
];

export const SEED_CLINICS: StudyClinic[] = [
  {
    id: "clinic-1",
    title: "Tooling Bootcamp 101: Git, GitHub, Linux CLI & Clean Lab Submissions",
    course_code: "CSC 2000",
    kind: "Study Clinic",
    event_date: "Wed, 20 Jan 2027",
    time_slot: "15:00 – 16:30 CAT",
    venue: "CS Lab 1 / Great East Road Campus",
    host_name: "UCS Academics Coordinator & 4th-Year Mentors",
    description:
      "Practical hands-on session covering SSH keys, Git branching, Linux terminal essentials, and formatting technical lab reports.",
    rsvp_count: 42,
    created_at: "2026-12-21T08:00:00Z",
  },
  {
    id: "clinic-2",
    title: "CSC 2111 & CSC 2912 Bottleneck Clinic: Two's Complement, Cache & Trees",
    course_code: "CSC 2111",
    kind: "Study Clinic",
    event_date: "Wed, 27 Jan 2027",
    time_slot: "15:00 – 16:30 CAT",
    venue: "NSLT / Natural Sciences Wing",
    host_name: "UCS Senior Peer Tutors",
    description:
      "Worked walkthrough of UNZA's highest-fail 2nd-year topics: fetch-execute register simulations and binary search tree complexity.",
    rsvp_count: 58,
    created_at: "2026-12-21T09:00:00Z",
  },
  {
    id: "clinic-3",
    title: "The Great UCS Tech Debate I: AI Coding Assistants vs CS Fundamentals",
    course_code: null,
    kind: "Tech Debate",
    event_date: "Fri, 19 Feb 2027",
    time_slot: "14:30 – 16:00 CAT",
    venue: "New Lecture Theatre (NSLT)",
    host_name: "UCS Academics Desk & Faculty Judges",
    description:
      "Oxford-style student debate fulfilling UCS Constitution Part 4, Sec 8(iii) with departmental lecturers on the judging panel.",
    rsvp_count: 74,
    created_at: "2026-12-21T10:00:00Z",
  },
  {
    id: "clinic-4",
    title: "CSC 3301 & CSC 3712 Deep Dive: Memory Management & PostgreSQL Indexes",
    course_code: "CSC 3712",
    kind: "Exam Bootcamp",
    event_date: "Wed, 10 Mar 2027",
    time_slot: "15:00 – 17:00 CAT",
    venue: "Upper Dining Hall / Lab 2",
    host_name: "3rd & 4th Year High Performers",
    description:
      "Pre-CA intensive clinic solving real EXPLAIN ANALYZE optimization plans, B+ tree lookups, and lexical vs dynamic scoping.",
    rsvp_count: 63,
    created_at: "2026-12-21T11:00:00Z",
  },
];

export const SEED_REQUESTS: MaterialRequest[] = [
  {
    id: "req-1",
    requester_name: "Mwansa Banda",
    computer_number: "2024018421",
    year_level: 3,
    course_code: "CSC 3402",
    request_type: "Missing Past Paper",
    details: "Looking for 2022 and 2023 Deferred/Supplementary Operating Systems papers with Banker's Algorithm solutions.",
    status: "in_progress",
    upvotes: 14,
    created_at: "2026-12-22T11:00:00Z",
  },
  {
    id: "req-2",
    requester_name: "Natasha Phiri",
    computer_number: "2025041290",
    year_level: 2,
    course_code: "CSC 2202",
    request_type: "Tutoring Clinic",
    details: "Can we schedule an extra Wednesday clinic on Strong Mathematical Induction and Recurrence Relations before Test 1?",
    status: "open",
    upvotes: 21,
    created_at: "2026-12-23T09:15:00Z",
  },
  {
    id: "req-3",
    requester_name: "Kelvin Sichone",
    computer_number: "2023009812",
    year_level: 4,
    course_code: "CSC 4822",
    request_type: "Study Notes",
    details: "Need worked LL(1) and SLR(1) parse table construction walkthroughs from last year's Compiler Construction cohort.",
    status: "open",
    upvotes: 9,
    created_at: "2026-12-23T14:40:00Z",
  },
];
