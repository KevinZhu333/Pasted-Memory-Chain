import { Router, type IRouter } from "express";
import path from "path";
import fs from "fs";
import {
  GetChainLatestParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const workspaceRoot = process.cwd().endsWith(path.join("artifacts", "api-server"))
  ? path.resolve(process.cwd(), "../..")
  : process.cwd();

const sampleChainPath = path.resolve(workspaceRoot, "artifacts/memory-chain/public/sample-chain.json");

router.get("/chains/by-session/:shareId/latest", async (req, res): Promise<void> => {
  const params = GetChainLatestParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { shareId } = params.data;

  if (shareId === "demo" || shareId === "sample") {
    try {
      const raw = fs.readFileSync(sampleChainPath, "utf-8");
      const chain = JSON.parse(raw);
      res.json(chain);
      return;
    } catch {
      req.log.error({ shareId }, "Failed to read sample chain");
      res.status(404).json({ error: "Sample chain not found" });
      return;
    }
  }

  res.status(404).json({ error: "Chain not found", detail: "No chain has been generated for this share yet." });
});

router.get("/chains/by-session/:shareId/files", async (req, res): Promise<void> => {
  const rawShareId = Array.isArray(req.params.shareId) ? req.params.shareId[0] : req.params.shareId;
  const filePath = Array.isArray(req.query.path) ? req.query.path[0] : req.query.path;

  if (!filePath || typeof filePath !== "string") {
    res.status(400).json({ error: "Missing path query parameter" });
    return;
  }

  req.log.info({ shareId: rawShareId, filePath }, "File preview requested");

  res.status(404).json({ error: "File not available in this environment", detail: "File preview requires a live Cowork session." });
});

export default router;
