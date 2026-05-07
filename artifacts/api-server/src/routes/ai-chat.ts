import { Router } from "express";
import { AskAiBody } from "@workspace/api-zod";

const router = Router();

const AI_RESPONSES: Record<string, { reply: string; topic: string }> = {
  derivative: {
    reply:
      "A derivative measures the instantaneous rate of change of a function. Think of it as the slope of a curve at a specific point. For f(x) = x², the derivative f'(x) = 2x tells you how fast the function is increasing at any x. Geometrically, it's the slope of the tangent line at that point.",
    topic: "Calculus - Derivatives",
  },
  integral: {
    reply:
      "An integral is essentially the reverse of a derivative — it finds the area under a curve. The indefinite integral ∫f(x)dx gives a family of functions (with +C), while the definite integral ∫ₐᵇf(x)dx gives the exact area between x=a and x=b. Integration is like summing infinitely many infinitely thin rectangles.",
    topic: "Calculus - Integration",
  },
  limit: {
    reply:
      "A limit describes the value a function approaches as the input approaches some value. For example, lim(x→2) of x² = 4 because x² gets arbitrarily close to 4 as x gets close to 2. Limits are the foundation of calculus — derivatives and integrals are both defined using limits.",
    topic: "Calculus - Limits",
  },
  matrix: {
    reply:
      "A matrix is a rectangular array of numbers arranged in rows and columns. Matrices are powerful tools for solving systems of linear equations, transforming geometric shapes, and representing data. Key operations include addition (element-wise), multiplication (row × column dot products), and finding determinants and inverses.",
    topic: "Algebra - Matrices",
  },
  overfitting: {
    reply:
      "Overfitting happens when a model learns the training data too well — including its noise and random fluctuations — and fails to generalize to new unseen data. Signs: very high training accuracy but low validation accuracy. Solutions include: regularization (L1/L2), dropout, cross-validation, early stopping, and getting more training data.",
    topic: "AI Basics - Machine Learning",
  },
  neuralnetwork: {
    reply:
      "A neural network is a computational model inspired by the human brain. It consists of layers of nodes (neurons): an input layer, one or more hidden layers, and an output layer. Each connection has a weight. During training, the network adjusts these weights using backpropagation and gradient descent to minimize prediction error.",
    topic: "AI Basics - Neural Networks",
  },
  pca: {
    reply:
      "Principal Component Analysis (PCA) is a dimensionality reduction technique. It finds new axes (principal components) that capture the maximum variance in your data. By projecting data onto fewer dimensions while preserving as much information as possible, PCA helps with visualization, noise reduction, and speeding up machine learning algorithms.",
    topic: "AI Basics - Data Preprocessing",
  },
  gradient: {
    reply:
      "Gradient descent is an optimization algorithm used to minimize the loss function in machine learning. It computes the gradient (slope) of the loss with respect to model parameters, then updates parameters in the opposite direction. Variants include Stochastic Gradient Descent (SGD), Mini-batch GD, Adam, and RMSProp — each with different update frequencies and adaptive learning rates.",
    topic: "AI Basics - Optimization",
  },
  algebra: {
    reply:
      "Algebra is the branch of mathematics dealing with symbols and rules for manipulating those symbols. It generalizes arithmetic by using variables to represent numbers. Core topics include solving equations, working with polynomials, factoring, systems of equations, and matrix algebra — all foundational for engineering and data science.",
    topic: "Algebra - Fundamentals",
  },
  calculus: {
    reply:
      "Calculus is the mathematics of continuous change. It has two main branches: differential calculus (studying rates of change and slopes — derivatives) and integral calculus (studying accumulation of quantities and areas — integrals). The Fundamental Theorem of Calculus connects them: integration and differentiation are inverse operations.",
    topic: "Calculus - Overview",
  },
};

const DEFAULT_RESPONSES = [
  {
    reply:
      "That's a great question! In mathematics and AI, breaking complex problems into smaller parts is key. Could you be more specific? For example, are you asking about a calculus concept like derivatives or integrals, an algebra topic like matrices, or an AI concept like neural networks?",
    topic: "General",
  },
  {
    reply:
      "Interesting! This touches on fundamental concepts in your curriculum. The best way to understand this is to start with the definition, then work through examples step by step. Try to connect this concept to something you already know — that's how deep understanding forms.",
    topic: "General",
  },
  {
    reply:
      "Great question for a B.Tech student! This is an area where many students find clarity through visual intuition and practice problems. I recommend working through 3-5 examples of increasing complexity after understanding the theory. Would you like me to explain more specifically?",
    topic: "General",
  },
];

router.post("/ai/chat", (req, res) => {
  const parsed = AskAiBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { message } = parsed.data;
  const lower = message.toLowerCase().replace(/\s+/g, "");

  let response = null;

  for (const [keyword, resp] of Object.entries(AI_RESPONSES)) {
    if (lower.includes(keyword)) {
      response = resp;
      break;
    }
  }

  if (!response) {
    response =
      DEFAULT_RESPONSES[Math.floor(Math.random() * DEFAULT_RESPONSES.length)];
  }

  res.json(response);
});

export default router;
