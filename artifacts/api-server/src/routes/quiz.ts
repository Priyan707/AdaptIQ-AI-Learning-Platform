import { Router } from "express";
import { GetQuizQuestionsQueryParams, AnalyzeQuizBody } from "@workspace/api-zod";
import { ai } from "@workspace/integrations-gemini-ai";

const router = Router();

const ALL_QUESTIONS = [
  // ── CALCULUS ──────────────────────────────────────────────────────────────
  { id: "c1", topic: "Derivatives", subject: "Calculus", difficulty: "easy",
    question: "What is the derivative of f(x) = x²?",
    options: ["2x", "x²", "2", "x"], correctAnswer: 0 },
  { id: "c2", topic: "Limits", subject: "Calculus", difficulty: "easy",
    question: "What is the limit of (x² − 1)/(x − 1) as x → 1?",
    options: ["0", "1", "2", "undefined"], correctAnswer: 2 },
  { id: "c3", topic: "Integration", subject: "Calculus", difficulty: "medium",
    question: "What is the integral of 2x dx?",
    options: ["x²", "x² + C", "2", "2x² + C"], correctAnswer: 1 },
  { id: "c4", topic: "Derivatives", subject: "Calculus", difficulty: "medium",
    question: "What is d/dx(sin x)?",
    options: ["-cos x", "cos x", "-sin x", "tan x"], correctAnswer: 1 },
  { id: "c5", topic: "Integration", subject: "Calculus", difficulty: "hard",
    question: "Evaluate ∫₀¹ x·eˣ dx",
    options: ["1", "e − 1", "e", "e + 1"], correctAnswer: 1 },
  { id: "c6", topic: "Limits", subject: "Calculus", difficulty: "easy",
    question: "What is lim(x→0) sin(x)/x?",
    options: ["0", "∞", "1", "undefined"], correctAnswer: 2 },
  { id: "c7", topic: "Derivatives", subject: "Calculus", difficulty: "easy",
    question: "What is the derivative of a constant?",
    options: ["1", "0", "the constant itself", "undefined"], correctAnswer: 1 },
  { id: "c8", topic: "Integration", subject: "Calculus", difficulty: "easy",
    question: "What is ∫ dx?",
    options: ["0", "1", "x + C", "x"], correctAnswer: 2 },
  { id: "c9", topic: "Derivatives", subject: "Calculus", difficulty: "hard",
    question: "What is d/dx(ln x)?",
    options: ["ln x", "1/x", "x", "e^x"], correctAnswer: 1 },
  { id: "c10", topic: "Integration", subject: "Calculus", difficulty: "hard",
    question: "What is ∫ eˣ dx?",
    options: ["eˣ + C", "eˣ", "xe^x + C", "e^(x+1)/(x+1) + C"], correctAnswer: 0 },

  // ── ALGEBRA ───────────────────────────────────────────────────────────────
  { id: "a1", topic: "Linear Equations", subject: "Algebra", difficulty: "easy",
    question: "Solve for x: 2x + 4 = 10",
    options: ["2", "3", "4", "5"], correctAnswer: 1 },
  { id: "a2", topic: "Quadratics", subject: "Algebra", difficulty: "easy",
    question: "What are the roots of x² − 5x + 6 = 0?",
    options: ["2 and 3", "1 and 6", "−2 and −3", "4 and 1"], correctAnswer: 0 },
  { id: "a3", topic: "Matrices", subject: "Algebra", difficulty: "medium",
    question: "What is the determinant of [[2,3],[1,4]]?",
    options: ["5", "11", "8", "−1"], correctAnswer: 0 },
  { id: "a4", topic: "Polynomials", subject: "Algebra", difficulty: "medium",
    question: "Expand (x + 3)²",
    options: ["x² + 9", "x² + 6x + 9", "x² + 3x + 9", "x² + 6x + 3"], correctAnswer: 1 },
  { id: "a5", topic: "Matrices", subject: "Algebra", difficulty: "hard",
    question: "If A = [[1,2],[3,4]], what is A⁻¹?",
    options: ["[[-2,1],[1.5,−0.5]]", "[[4,−2],[−3,1]]", "[[−4,2],[3,−1]]", "[[2,−1],[−1.5,0.5]]"],
    correctAnswer: 0 },
  { id: "a6", topic: "Linear Equations", subject: "Algebra", difficulty: "easy",
    question: "What is the slope of the line y = 3x + 7?",
    options: ["7", "3", "3x", "1"], correctAnswer: 1 },
  { id: "a7", topic: "Quadratics", subject: "Algebra", difficulty: "medium",
    question: "The discriminant b²−4ac < 0 means the quadratic has:",
    options: ["Two real roots", "One real root", "No real roots", "Infinite roots"], correctAnswer: 2 },
  { id: "a8", topic: "Matrices", subject: "Algebra", difficulty: "easy",
    question: "What is the order of matrix [[1,2,3],[4,5,6]]?",
    options: ["2×3", "3×2", "3×3", "2×2"], correctAnswer: 0 },

  // ── PROBABILITY ───────────────────────────────────────────────────────────
  { id: "p1", topic: "Basic Probability", subject: "Probability", difficulty: "easy",
    question: "A fair coin is tossed. What is the probability of getting Heads?",
    options: ["1", "0", "0.5", "0.25"], correctAnswer: 2 },
  { id: "p2", topic: "Basic Probability", subject: "Probability", difficulty: "easy",
    question: "A die is rolled. Probability of getting a 6?",
    options: ["1/3", "1/6", "1/2", "1/4"], correctAnswer: 1 },
  { id: "p3", topic: "Bayes Theorem", subject: "Probability", difficulty: "medium",
    question: "Bayes' Theorem relates P(A|B) to:",
    options: ["P(A) only", "P(B|A), P(A), and P(B)", "P(A∩B) only", "P(A) + P(B)"], correctAnswer: 1 },
  { id: "p4", topic: "Distributions", subject: "Probability", difficulty: "medium",
    question: "Which distribution models the number of successes in n trials?",
    options: ["Normal", "Poisson", "Binomial", "Exponential"], correctAnswer: 2 },
  { id: "p5", topic: "Distributions", subject: "Probability", difficulty: "hard",
    question: "In a Normal distribution, what percentage of data lies within ±1σ?",
    options: ["95%", "99.7%", "68%", "50%"], correctAnswer: 2 },

  // ── PYTHON ────────────────────────────────────────────────────────────────
  { id: "py1", topic: "Python Basics", subject: "Python", difficulty: "easy",
    question: "What does len([1, 2, 3]) return in Python?",
    options: ["2", "3", "4", "Error"], correctAnswer: 1 },
  { id: "py2", topic: "Python Basics", subject: "Python", difficulty: "easy",
    question: "Which keyword defines a function in Python?",
    options: ["function", "def", "func", "define"], correctAnswer: 1 },
  { id: "py3", topic: "Python OOP", subject: "Python", difficulty: "medium",
    question: "What is the output of type(3.14) in Python?",
    options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'double'>"], correctAnswer: 1 },
  { id: "py4", topic: "Python OOP", subject: "Python", difficulty: "medium",
    question: "Which method is called automatically when a Python object is created?",
    options: ["__new__", "__create__", "__init__", "__start__"], correctAnswer: 2 },
  { id: "py5", topic: "Python Advanced", subject: "Python", difficulty: "hard",
    question: "What is a Python generator?",
    options: ["A class that generates random numbers", "A function that yields values lazily", "A built-in list factory", "A thread-safe queue"],
    correctAnswer: 1 },

  // ── C PROGRAMMING ─────────────────────────────────────────────────────────
  { id: "cp1", topic: "C Basics", subject: "C", difficulty: "easy",
    question: "What is the size of int in C (on a 32-bit system)?",
    options: ["1 byte", "2 bytes", "4 bytes", "8 bytes"], correctAnswer: 2 },
  { id: "cp2", topic: "C Basics", subject: "C", difficulty: "easy",
    question: "Which header file is needed for printf in C?",
    options: ["stdlib.h", "string.h", "stdio.h", "math.h"], correctAnswer: 2 },
  { id: "cp3", topic: "Pointers", subject: "C", difficulty: "medium",
    question: "What does *ptr mean in C?",
    options: ["Address of ptr", "Value at the address ptr points to", "Multiply ptr", "Null pointer"],
    correctAnswer: 1 },
  { id: "cp4", topic: "Pointers", subject: "C", difficulty: "medium",
    question: "What is a dangling pointer?",
    options: ["A pointer to a global variable", "A pointer that points to freed memory", "A NULL pointer", "A pointer to a function"],
    correctAnswer: 1 },
  { id: "cp5", topic: "Memory Management", subject: "C", difficulty: "hard",
    question: "Which function allocates memory and initialises it to zero in C?",
    options: ["malloc", "realloc", "calloc", "alloc"], correctAnswer: 2 },

  // ── JAVA ─────────────────────────────────────────────────────────────────
  { id: "j1", topic: "Java Basics", subject: "Java", difficulty: "easy",
    question: "Which keyword is used to create an object in Java?",
    options: ["create", "object", "new", "init"], correctAnswer: 2 },
  { id: "j2", topic: "Java Basics", subject: "Java", difficulty: "easy",
    question: "What is the default value of an int in Java?",
    options: ["null", "1", "0", "undefined"], correctAnswer: 2 },
  { id: "j3", topic: "Java OOP", subject: "Java", difficulty: "medium",
    question: "Which Java concept allows a subclass to override a method?",
    options: ["Encapsulation", "Abstraction", "Polymorphism", "Compilation"], correctAnswer: 2 },
  { id: "j4", topic: "Java OOP", subject: "Java", difficulty: "medium",
    question: "What does 'final' keyword do to a variable in Java?",
    options: ["Makes it private", "Makes it constant", "Makes it static", "Deletes it after use"],
    correctAnswer: 1 },
  { id: "j5", topic: "Java Advanced", subject: "Java", difficulty: "hard",
    question: "Which collection in Java maintains insertion order and allows duplicates?",
    options: ["HashSet", "TreeSet", "ArrayList", "HashMap"], correctAnswer: 2 },

  // ── DATA STRUCTURES & ALGORITHMS ─────────────────────────────────────────
  { id: "d1", topic: "Arrays & Linked Lists", subject: "DSA", difficulty: "easy",
    question: "What is the time complexity of accessing an element in an array?",
    options: ["O(n)", "O(log n)", "O(1)", "O(n²)"], correctAnswer: 2 },
  { id: "d2", topic: "Sorting", subject: "DSA", difficulty: "easy",
    question: "What is the best-case time complexity of Bubble Sort?",
    options: ["O(n²)", "O(n log n)", "O(n)", "O(1)"], correctAnswer: 2 },
  { id: "d3", topic: "Trees & Graphs", subject: "DSA", difficulty: "medium",
    question: "Which traversal visits the root first, then left, then right?",
    options: ["In-order", "Post-order", "Pre-order", "Level-order"], correctAnswer: 2 },
  { id: "d4", topic: "Sorting", subject: "DSA", difficulty: "medium",
    question: "What is the time complexity of Merge Sort?",
    options: ["O(n²)", "O(n log n)", "O(n)", "O(log n)"], correctAnswer: 1 },
  { id: "d5", topic: "Trees & Graphs", subject: "DSA", difficulty: "hard",
    question: "Dijkstra's algorithm is used for:",
    options: ["Sorting arrays", "Shortest path in a weighted graph", "Balancing trees", "String matching"],
    correctAnswer: 1 },
  { id: "d6", topic: "Arrays & Linked Lists", subject: "DSA", difficulty: "easy",
    question: "In a stack, which operation removes the top element?",
    options: ["push", "peek", "pop", "dequeue"], correctAnswer: 2 },
  { id: "d7", topic: "Trees & Graphs", subject: "DSA", difficulty: "medium",
    question: "A binary search tree guarantees search in O(log n) when it is:",
    options: ["Full", "Complete", "Balanced", "Traversed"], correctAnswer: 2 },

  // ── MACHINE LEARNING ──────────────────────────────────────────────────────
  { id: "ml1", topic: "ML Fundamentals", subject: "Machine Learning", difficulty: "easy",
    question: "Which algorithm is used for classification in supervised learning?",
    options: ["K-Means", "Decision Tree", "PCA", "DBSCAN"], correctAnswer: 1 },
  { id: "ml2", topic: "ML Fundamentals", subject: "Machine Learning", difficulty: "easy",
    question: "What does overfitting mean in machine learning?",
    options: ["Model performs well on unseen data", "Model memorises training data but fails on new data", "Model has too few parameters", "Model converges too slowly"],
    correctAnswer: 1 },
  { id: "ml3", topic: "Feature Engineering", subject: "Machine Learning", difficulty: "medium",
    question: "Which technique is used to reduce dimensionality?",
    options: ["PCA", "SVM", "Random Forest", "Gradient Boosting"], correctAnswer: 0 },
  { id: "ml4", topic: "Model Evaluation", subject: "Machine Learning", difficulty: "medium",
    question: "The F1 Score is the harmonic mean of:",
    options: ["Accuracy and Recall", "Precision and Recall", "Precision and Specificity", "Recall and AUC"],
    correctAnswer: 1 },
  { id: "ml5", topic: "Algorithms", subject: "Machine Learning", difficulty: "hard",
    question: "In gradient descent, what does the learning rate control?",
    options: ["Number of iterations", "Size of each step toward the minimum", "Training data size", "Model depth"],
    correctAnswer: 1 },
  { id: "ml6", topic: "ML Fundamentals", subject: "Machine Learning", difficulty: "easy",
    question: "Which type of learning uses labelled data?",
    options: ["Unsupervised", "Reinforcement", "Supervised", "Semi-supervised"], correctAnswer: 2 },
  { id: "ml7", topic: "Model Evaluation", subject: "Machine Learning", difficulty: "medium",
    question: "Cross-validation is used to:",
    options: ["Speed up training", "Evaluate model generalisation", "Augment training data", "Reduce model size"],
    correctAnswer: 1 },

  // ── DEEP LEARNING ─────────────────────────────────────────────────────────
  { id: "dl1", topic: "Neural Networks", subject: "Deep Learning", difficulty: "easy",
    question: "What activation function outputs values between 0 and 1?",
    options: ["ReLU", "Tanh", "Sigmoid", "Softmax"], correctAnswer: 2 },
  { id: "dl2", topic: "Neural Networks", subject: "Deep Learning", difficulty: "easy",
    question: "What is a convolutional neural network mainly used for?",
    options: ["Text generation", "Image recognition", "Time series prediction", "Reinforcement learning"],
    correctAnswer: 1 },
  { id: "dl3", topic: "Training", subject: "Deep Learning", difficulty: "medium",
    question: "What is the vanishing gradient problem?",
    options: ["Gradients become too large during backpropagation", "Gradients become near zero, preventing early layers from updating", "Loss function has multiple local minima", "Model output approaches infinity"],
    correctAnswer: 1 },
  { id: "dl4", topic: "Training", subject: "Deep Learning", difficulty: "medium",
    question: "Dropout in neural networks is used to:",
    options: ["Speed up inference", "Increase model depth", "Prevent overfitting", "Reduce training data"],
    correctAnswer: 2 },
  { id: "dl5", topic: "Architectures", subject: "Deep Learning", difficulty: "hard",
    question: "The attention mechanism in Transformers computes:",
    options: ["Convolutions on inputs", "Weighted sum of values based on query-key similarity", "Recurrent hidden states", "Pooling over feature maps"],
    correctAnswer: 1 },

  // ── DBMS ──────────────────────────────────────────────────────────────────
  { id: "db1", topic: "SQL Basics", subject: "DBMS", difficulty: "easy",
    question: "Which SQL command is used to retrieve data from a table?",
    options: ["INSERT", "UPDATE", "SELECT", "DELETE"], correctAnswer: 2 },
  { id: "db2", topic: "SQL Basics", subject: "DBMS", difficulty: "easy",
    question: "What does PRIMARY KEY ensure in a table?",
    options: ["Data encryption", "Unique identification of each row", "Faster sorting", "Column indexing"],
    correctAnswer: 1 },
  { id: "db3", topic: "Normalisation", subject: "DBMS", difficulty: "medium",
    question: "Which normal form eliminates partial dependencies?",
    options: ["1NF", "2NF", "3NF", "BCNF"], correctAnswer: 1 },
  { id: "db4", topic: "Transactions", subject: "DBMS", difficulty: "medium",
    question: "ACID in databases stands for:",
    options: ["Array, Code, Index, Data", "Atomicity, Consistency, Isolation, Durability", "Access, Control, Insert, Delete", "Async, Concurrent, Integrated, Dynamic"],
    correctAnswer: 1 },
  { id: "db5", topic: "Transactions", subject: "DBMS", difficulty: "hard",
    question: "In the two-phase locking protocol, the growing phase:",
    options: ["Only releases locks", "Both acquires and releases locks", "Only acquires locks", "Acquires no locks"],
    correctAnswer: 2 },

  // ── OPERATING SYSTEMS ─────────────────────────────────────────────────────
  { id: "os1", topic: "Process Management", subject: "Operating Systems", difficulty: "easy",
    question: "What is a process in an operating system?",
    options: ["A file stored on disk", "A program in execution", "A hardware interrupt", "A network socket"],
    correctAnswer: 1 },
  { id: "os2", topic: "Memory Management", subject: "Operating Systems", difficulty: "easy",
    question: "Virtual memory allows a process to:",
    options: ["Use more CPU cores", "Use more memory than physically available", "Access the GPU", "Compress files"],
    correctAnswer: 1 },
  { id: "os3", topic: "Process Management", subject: "Operating Systems", difficulty: "medium",
    question: "Which scheduling algorithm gives CPU to the process with the shortest burst time?",
    options: ["FCFS", "Round Robin", "SJF", "Priority"], correctAnswer: 2 },
  { id: "os4", topic: "Deadlocks", subject: "Operating Systems", difficulty: "medium",
    question: "Deadlock prevention works by:",
    options: ["Ignoring deadlocks", "Detecting and killing processes", "Ensuring at least one Coffman condition never holds", "Rolling back transactions"],
    correctAnswer: 2 },
  { id: "os5", topic: "Deadlocks", subject: "Operating Systems", difficulty: "hard",
    question: "Banker's Algorithm is used for:",
    options: ["Memory allocation tracking", "Deadlock avoidance", "Scheduling", "File system management"],
    correctAnswer: 1 },

  // ── COMPUTER NETWORKS ────────────────────────────────────────────────────
  { id: "cn1", topic: "OSI Model", subject: "Computer Networks", difficulty: "easy",
    question: "How many layers does the OSI model have?",
    options: ["4", "5", "6", "7"], correctAnswer: 3 },
  { id: "cn2", topic: "Protocols", subject: "Computer Networks", difficulty: "easy",
    question: "Which protocol assigns IP addresses automatically?",
    options: ["DNS", "FTP", "DHCP", "HTTP"], correctAnswer: 2 },
  { id: "cn3", topic: "Protocols", subject: "Computer Networks", difficulty: "medium",
    question: "TCP differs from UDP because TCP is:",
    options: ["Faster but lossy", "Connection-oriented and reliable", "Used only for video streaming", "Stateless"],
    correctAnswer: 1 },
  { id: "cn4", topic: "Routing", subject: "Computer Networks", difficulty: "medium",
    question: "Which routing protocol uses Dijkstra's algorithm?",
    options: ["RIP", "BGP", "OSPF", "EIGRP"], correctAnswer: 2 },
  { id: "cn5", topic: "Security", subject: "Computer Networks", difficulty: "hard",
    question: "In TLS, the handshake phase is used to:",
    options: ["Transfer application data", "Establish shared encryption keys", "Assign IP addresses", "Compress packets"],
    correctAnswer: 1 },
];

const ANALYSIS_SYSTEM_PROMPT = `You are AdaptIQ AI Tutor. Given a student's quiz performance data, write a concise personalised analysis (3–4 sentences) that:
1. Mentions their strongest and weakest subjects by name
2. Gives a specific, actionable improvement tip for the weakest subject
3. Ends with a motivational line

Keep it friendly, specific, and encouraging. Do NOT use bullet points — write in flowing prose.`;

router.get("/quiz/questions", (req, res) => {
  const parsed = GetQuizQuestionsQueryParams.safeParse(req.query);
  const { difficulty, subject } = parsed.success ? parsed.data : {};
  const topic = req.query.topic as string | undefined;

  let questions = ALL_QUESTIONS;
  if (difficulty) {
    questions = questions.filter((q) => q.difficulty === difficulty);
  }
  if (subject) {
    questions = questions.filter((q) =>
      q.subject.toLowerCase() === subject.toLowerCase()
    );
  }
  if (topic) {
    questions = questions.filter((q) =>
      q.topic.toLowerCase() === topic.toLowerCase()
    );
  }

  res.json(questions);
});

router.post("/quiz/analyze", async (req, res) => {
  const parsed = AnalyzeQuizBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { answers } = parsed.data;
  const questionMap = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));
  const topicStats: Record<string, { correct: number; total: number }> = {};
  let totalCorrect = 0;

  for (const answer of answers) {
    const question = questionMap.get(answer.questionId);
    if (!question) continue;
    const subject = question.subject;
    if (!topicStats[subject]) topicStats[subject] = { correct: 0, total: 0 };
    topicStats[subject].total++;
    if (answer.selectedAnswer === question.correctAnswer) {
      topicStats[subject].correct++;
      totalCorrect++;
    }
  }

  const reportByTopic: Record<string, { percentage: number; level: string; correct: number; total: number }> = {};
  for (const [subject, stats] of Object.entries(topicStats)) {
    const pct = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
    let level = "Average";
    if (pct < 40) level = "Weak";
    else if (pct > 70) level = "Strong";
    reportByTopic[subject] = { percentage: Math.round(pct), level, correct: stats.correct, total: stats.total };
  }

  const overallPct = answers.length > 0 ? (totalCorrect / answers.length) * 100 : 0;
  let overallLevel = "Average";
  if (overallPct < 40) overallLevel = "Weak";
  else if (overallPct > 70) overallLevel = "Strong";

  const weakTopics = Object.entries(reportByTopic).filter(([, v]) => v.level === "Weak").map(([k]) => k);
  const strongTopics = Object.entries(reportByTopic).filter(([, v]) => v.level === "Strong").map(([k]) => k);

  const recommendations: string[] = [];
  if (weakTopics.includes("Calculus")) { recommendations.push("Practice derivatives and integrals daily for 20 minutes"); recommendations.push("Review limit theorems with worked examples"); }
  if (weakTopics.includes("Algebra")) { recommendations.push("Revise matrix operations and determinants"); recommendations.push("Practice solving quadratic equations"); }
  if (weakTopics.includes("Probability")) { recommendations.push("Study Bayes theorem with real-world examples"); recommendations.push("Work through binomial and normal distribution problems"); }
  if (weakTopics.includes("Python")) { recommendations.push("Build small daily Python scripts to reinforce syntax"); recommendations.push("Study OOP concepts: classes, inheritance, polymorphism"); }
  if (weakTopics.includes("C")) { recommendations.push("Practice pointer arithmetic and memory management in C"); recommendations.push("Implement linked lists and stacks from scratch"); }
  if (weakTopics.includes("Java")) { recommendations.push("Study Java OOP pillars: encapsulation, inheritance, polymorphism"); recommendations.push("Practice collections framework: ArrayList, HashMap, HashSet"); }
  if (weakTopics.includes("DSA")) { recommendations.push("Implement common sorting algorithms from scratch"); recommendations.push("Practice tree traversals and graph BFS/DFS daily"); }
  if (weakTopics.includes("Machine Learning")) { recommendations.push("Study gradient descent and loss functions in depth"); recommendations.push("Implement a simple linear regression from scratch"); }
  if (weakTopics.includes("Deep Learning")) { recommendations.push("Understand backpropagation mathematically step-by-step"); recommendations.push("Experiment with small neural networks using PyTorch or Keras"); }
  if (weakTopics.includes("DBMS")) { recommendations.push("Practice SQL joins and normalisation exercises"); recommendations.push("Study ACID properties and transaction management"); }
  if (weakTopics.includes("Operating Systems")) { recommendations.push("Study CPU scheduling algorithms with diagrams"); recommendations.push("Understand deadlock conditions and Banker's algorithm"); }
  if (weakTopics.includes("Computer Networks")) { recommendations.push("Memorise the OSI model layers and their functions"); recommendations.push("Practice subnetting and understand TCP vs UDP differences"); }
  if (recommendations.length === 0) {
    recommendations.push("Excellent performance! Try harder difficulty questions next");
    recommendations.push("Explore advanced topics and competitive-level problems");
  }

  let recommendedDifficulty = "medium";
  if (overallPct < 40) recommendedDifficulty = "easy";
  else if (overallPct > 70) recommendedDifficulty = "hard";

  // AI-powered personalised insight
  let aiInsight: string | undefined;
  try {
    const statsForAI = Object.entries(reportByTopic)
      .map(([subj, s]) => `${subj}: ${s.percentage}% (${s.level})`)
      .join(", ");
    const prompt = `Student quiz results — ${statsForAI}. Overall score: ${Math.round(overallPct)}% (${overallLevel}). Weak topics: ${weakTopics.join(", ") || "none"}. Strong topics: ${strongTopics.join(", ") || "none"}.`;
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { systemInstruction: ANALYSIS_SYSTEM_PROMPT },
    });
    aiInsight = result.text ?? undefined;
  } catch (_err) {
    aiInsight = undefined;
  }

  res.json({
    totalScore: totalCorrect,
    totalQuestions: answers.length,
    overallPercentage: Math.round(overallPct),
    overallLevel,
    reportByTopic,
    weakTopics,
    strongTopics,
    recommendations,
    recommendedDifficulty,
    aiInsight,
    attemptedAt: new Date().toISOString(),
  });
});

export default router;
