import { Router, type IRouter } from "express";
import healthRouter from "./health";
import chainsRouter from "./chains";
import sharesRouter from "./shares";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chainsRouter);
router.use(sharesRouter);

export default router;
