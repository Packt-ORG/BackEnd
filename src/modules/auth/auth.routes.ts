import { Router } from "express";
import { randomUUID } from "crypto";

export const authRouter = Router();

authRouter.get("/nonce", (_req, res) => {
  res.json({
    data: {
      nonce: randomUUID(),
      expiresInSeconds: 300
    }
  });
});
