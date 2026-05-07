import { Router } from "express";

const router = Router();

router.get("/dashboard/summary", (_req, res) => {
  const summary = {
    totalAttempts: 12,
    averageScore: 64,
    strongSubjects: ["Algebra"],
    weakSubjects: ["Calculus"],
    recentActivity: [
      { label: "Quiz Attempt #12", score: 73, level: "Strong", date: "2025-05-07" },
      { label: "Quiz Attempt #11", score: 53, level: "Average", date: "2025-05-06" },
      { label: "Quiz Attempt #10", score: 40, level: "Average", date: "2025-05-05" },
      { label: "Quiz Attempt #9", score: 27, level: "Weak", date: "2025-05-04" },
      { label: "Quiz Attempt #8", score: 67, level: "Average", date: "2025-05-03" },
    ],
    subjectBreakdown: [
      { subject: "Calculus", avgScore: 52, attempts: 12 },
      { subject: "Algebra", avgScore: 74, attempts: 10 },
      { subject: "AI Basics", avgScore: 61, attempts: 8 },
    ],
  };

  res.json(summary);
});

router.get("/reports/history", (_req, res) => {
  const history = [
    {
      id: "r12",
      attemptedAt: "2025-05-07T14:32:00Z",
      totalScore: 11,
      totalQuestions: 15,
      overallPercentage: 73,
      overallLevel: "Strong",
      weakTopics: [],
    },
    {
      id: "r11",
      attemptedAt: "2025-05-06T10:15:00Z",
      totalScore: 8,
      totalQuestions: 15,
      overallPercentage: 53,
      overallLevel: "Average",
      weakTopics: ["Calculus"],
    },
    {
      id: "r10",
      attemptedAt: "2025-05-05T09:00:00Z",
      totalScore: 6,
      totalQuestions: 15,
      overallPercentage: 40,
      overallLevel: "Average",
      weakTopics: ["Calculus", "AI Basics"],
    },
    {
      id: "r9",
      attemptedAt: "2025-05-04T16:45:00Z",
      totalScore: 4,
      totalQuestions: 15,
      overallPercentage: 27,
      overallLevel: "Weak",
      weakTopics: ["Calculus", "Algebra", "AI Basics"],
    },
    {
      id: "r8",
      attemptedAt: "2025-05-03T11:30:00Z",
      totalScore: 10,
      totalQuestions: 15,
      overallPercentage: 67,
      overallLevel: "Average",
      weakTopics: ["Calculus"],
    },
  ];

  res.json(history);
});

export default router;
