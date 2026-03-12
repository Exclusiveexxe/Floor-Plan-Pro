import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import registerRouter from "./register";
import tablesRouter from "./tables";
import reservationsRouter from "./reservations";
import analyticsRouter from "./analytics";
import exportRouter from "./exportRoute";
import menuRouter from "./menu";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/register", registerRouter);
router.use("/tables", tablesRouter);
router.use("/reservations", reservationsRouter);
router.use("/analytics", analyticsRouter);
router.use("/export", exportRouter);
router.use("/menu", menuRouter);

export default router;
