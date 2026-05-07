import { Router, type IRouter } from "express";
import healthRouter from "./health";
import quizRouter from "./quiz";
import aiChatRouter from "./ai-chat";
import dashboardRouter from "./dashboard";
import geminiRouter from "./gemini";

const router: IRouter = Router();

router.use(healthRouter);
router.use(quizRouter);
router.use(aiChatRouter);
router.use(dashboardRouter);
router.use(geminiRouter);

export default router;
