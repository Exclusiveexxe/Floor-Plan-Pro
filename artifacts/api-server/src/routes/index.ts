import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import tablesRouter from "./tables";
import reservationsRouter from "./reservations";
import analyticsRouter from "./analytics";
import exportRouter from "./exportRoute";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/tables", tablesRouter);
router.use("/reservations", reservationsRouter);
router.use("/analytics", analyticsRouter);
router.use("/export", exportRouter);

export default router;
