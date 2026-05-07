import { Router, type IRouter } from "express";
import healthRouter from "./health";
import quizRouter from "./quiz";
import aiChatRouter from "./ai-chat";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(quizRouter);
router.use(aiChatRouter);
router.use(dashboardRouter);

export default router;
