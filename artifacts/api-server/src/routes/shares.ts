import { Router, type IRouter } from "express";
import {
  GetShareStatusParams,
  GetMemoryStatusParams,
  ContinueShareParams,
  ContinueShareBody,
  RetryShareParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/shares/:shareId/status", async (req, res): Promise<void> => {
  const params = GetShareStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { shareId } = params.data;
  req.log.info({ shareId }, "Share status requested");

  res.json({
    status: "unavailable",
    retryable: false,
    detail: "Memory Chain B status endpoint not configured in this environment.",
  });
});

router.get("/shares/:shareId/memory-status", async (req, res): Promise<void> => {
  const params = GetMemoryStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { shareId } = params.data;
  req.log.info({ shareId }, "Memory status requested");

  res.json({
    status: "unavailable",
    retryable: false,
    detail: "Cowork A memory-status endpoint not configured in this environment.",
  });
});

router.post("/shares/:shareId/continue", async (req, res): Promise<void> => {
  const params = ContinueShareParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = ContinueShareBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { shareId } = params.data;
  const { upToTurn } = parsed.data;
  req.log.info({ shareId, upToTurn }, "Continue share requested");

  res.status(503).json({ error: "Continue is not available in this environment. This requires a live Cowork A connection." });
});

router.post("/shares/:shareId/retry", async (req, res): Promise<void> => {
  const params = RetryShareParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { shareId } = params.data;
  req.log.info({ shareId }, "Retry share requested");

  res.status(503).json({ error: "Retry is not available in this environment. This requires a live Cowork A connection." });
});

export default router;
