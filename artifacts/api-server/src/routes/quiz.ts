import { Router } from "express";
import { GetQuizQuestionsQueryParams, AnalyzeQuizBody } from "@workspace/api-zod";

const router = Router();

const ALL_QUESTIONS = [
  // Calculus - Easy
  {
    id: "c1",
    topic: "Derivatives",
    subject: "Calculus",
    difficulty: "easy",
    question: "What is the derivative of f(x) = x²?",
    options: ["2x", "x²", "2", "x"],
    correctAnswer: 0,
  },
  {
    id: "c2",
    topic: "Limits",
    subject: "Calculus",
    difficulty: "easy",
    question: "What is the limit of (x² - 1)/(x - 1) as x → 1?",
    options: ["0", "1", "2", "undefined"],
    correctAnswer: 2,
  },
  {
    id: "c3",
    topic: "Integration",
    subject: "Calculus",
    difficulty: "medium",
    question: "What is the integral of 2x dx?",
    options: ["x²", "x² + C", "2", "2x² + C"],
    correctAnswer: 1,
  },
  {
    id: "c4",
    topic: "Derivatives",
    subject: "Calculus",
    difficulty: "medium",
    question: "What is d/dx(sin x)?",
    options: ["-cos x", "cos x", "-sin x", "tan x"],
    correctAnswer: 1,
  },
  {
    id: "c5",
    topic: "Integration",
    subject: "Calculus",
    difficulty: "hard",
    question: "Evaluate ∫₀¹ x·eˣ dx",
    options: ["1", "e - 1", "e", "e + 1"],
    correctAnswer: 1,
  },
  // Algebra - Easy
  {
    id: "a1",
    topic: "Linear Equations",
    subject: "Algebra",
    difficulty: "easy",
    question: "Solve for x: 2x + 4 = 10",
    options: ["2", "3", "4", "5"],
    correctAnswer: 1,
  },
  {
    id: "a2",
    topic: "Quadratics",
    subject: "Algebra",
    difficulty: "easy",
    question: "What are the roots of x² - 5x + 6 = 0?",
    options: ["2 and 3", "1 and 6", "-2 and -3", "4 and 1"],
    correctAnswer: 0,
  },
  {
    id: "a3",
    topic: "Matrices",
    subject: "Algebra",
    difficulty: "medium",
    question: "What is the determinant of the matrix [[2,3],[1,4]]?",
    options: ["5", "11", "8", "-1"],
    correctAnswer: 0,
  },
  {
    id: "a4",
    topic: "Polynomials",
    subject: "Algebra",
    difficulty: "medium",
    question: "Expand (x + 3)²",
    options: ["x² + 9", "x² + 6x + 9", "x² + 3x + 9", "x² + 6x + 3"],
    correctAnswer: 1,
  },
  {
    id: "a5",
    topic: "Matrices",
    subject: "Algebra",
    difficulty: "hard",
    question: "If A = [[1,2],[3,4]], what is A⁻¹?",
    options: [
      "[[-2,1],[1.5,-0.5]]",
      "[[4,-2],[-3,1]]",
      "[[-4,2],[3,-1]]",
      "[[2,-1],[-1.5,0.5]]",
    ],
    correctAnswer: 0,
  },
  // AI Basics - Easy
  {
    id: "ai1",
    topic: "Machine Learning",
    subject: "AI Basics",
    difficulty: "easy",
    question: "Which algorithm is used for classification in supervised learning?",
    options: [
      "K-Means",
      "Decision Tree",
      "PCA",
      "DBSCAN",
    ],
    correctAnswer: 1,
  },
  {
    id: "ai2",
    topic: "Neural Networks",
    subject: "AI Basics",
    difficulty: "easy",
    question: "What activation function outputs values between 0 and 1?",
    options: ["ReLU", "Tanh", "Sigmoid", "Softmax"],
    correctAnswer: 2,
  },
  {
    id: "ai3",
    topic: "Machine Learning",
    subject: "AI Basics",
    difficulty: "medium",
    question: "What does overfitting mean in machine learning?",
    options: [
      "Model performs well on unseen data",
      "Model memorizes training data but fails on new data",
      "Model has too few parameters",
      "Model converges too slowly",
    ],
    correctAnswer: 1,
  },
  {
    id: "ai4",
    topic: "Data Preprocessing",
    subject: "AI Basics",
    difficulty: "medium",
    question: "Which technique is used to reduce dimensionality?",
    options: ["PCA", "SVM", "Random Forest", "Gradient Boosting"],
    correctAnswer: 0,
  },
  {
    id: "ai5",
    topic: "Neural Networks",
    subject: "AI Basics",
    difficulty: "hard",
    question: "What is the vanishing gradient problem?",
    options: [
      "Gradients become too large during backpropagation",
      "Gradients become near zero, preventing early layer weights from updating",
      "Loss function has multiple local minima",
      "Model output approaches infinity",
    ],
    correctAnswer: 1,
  },
];

router.get("/quiz/questions", (req, res) => {
  const parsed = GetQuizQuestionsQueryParams.safeParse(req.query);
  const { difficulty, subject } = parsed.success ? parsed.data : {};

  let questions = ALL_QUESTIONS;
  if (difficulty) {
    questions = questions.filter((q) => q.difficulty === difficulty);
  }
  if (subject) {
    questions = questions.filter((q) =>
      q.subject.toLowerCase() === subject.toLowerCase()
    );
  }

  res.json(questions);
});

router.post("/quiz/analyze", (req, res) => {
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
    if (!topicStats[subject]) {
      topicStats[subject] = { correct: 0, total: 0 };
    }
    topicStats[subject].total++;

    if (answer.selectedAnswer === question.correctAnswer) {
      topicStats[subject].correct++;
      totalCorrect++;
    }
  }

  const reportByTopic: Record<
    string,
    { percentage: number; level: string; correct: number; total: number }
  > = {};

  for (const [subject, stats] of Object.entries(topicStats)) {
    const pct = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
    let level = "Average";
    if (pct < 40) level = "Weak";
    else if (pct > 70) level = "Strong";

    reportByTopic[subject] = {
      percentage: Math.round(pct),
      level,
      correct: stats.correct,
      total: stats.total,
    };
  }

  const overallPct =
    answers.length > 0 ? (totalCorrect / answers.length) * 100 : 0;
  let overallLevel = "Average";
  if (overallPct < 40) overallLevel = "Weak";
  else if (overallPct > 70) overallLevel = "Strong";

  const weakTopics = Object.entries(reportByTopic)
    .filter(([, v]) => v.level === "Weak")
    .map(([k]) => k);
  const strongTopics = Object.entries(reportByTopic)
    .filter(([, v]) => v.level === "Strong")
    .map(([k]) => k);

  const recommendations: string[] = [];
  if (weakTopics.includes("Calculus")) {
    recommendations.push("Practice derivatives and integrals daily");
    recommendations.push("Review limit theorems");
  }
  if (weakTopics.includes("Algebra")) {
    recommendations.push("Revise matrix operations and determinants");
    recommendations.push("Practice quadratic equations");
  }
  if (weakTopics.includes("AI Basics")) {
    recommendations.push("Study machine learning fundamentals");
    recommendations.push("Explore neural network architectures");
  }
  if (recommendations.length === 0) {
    recommendations.push("Great work! Try harder difficulty questions");
    recommendations.push("Explore advanced topics in your strong areas");
  }

  let recommendedDifficulty = "medium";
  if (overallPct < 40) recommendedDifficulty = "easy";
  else if (overallPct > 70) recommendedDifficulty = "hard";

  const report = {
    totalScore: totalCorrect,
    totalQuestions: answers.length,
    overallPercentage: Math.round(overallPct),
    overallLevel,
    reportByTopic,
    weakTopics,
    strongTopics,
    recommendations,
    recommendedDifficulty,
    attemptedAt: new Date().toISOString(),
  };

  res.json(report);
});

export default router;
