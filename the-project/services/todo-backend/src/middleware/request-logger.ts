import type { NextFunction, Request, Response } from "express";

const SKIPPED_PATHS = new Set(["/healthz", "/livez"]);

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (SKIPPED_PATHS.has(req.path)) {
    next();
    return;
  }

  const start = performance.now();

  res.on("finish", () => {
    console.log(
      JSON.stringify({
        level: res.statusCode >= 500 ? "error" : "info",
        msg: "request",
        method: req.method,
        path: req.originalUrl.split("?")[0],
        status: res.statusCode,
        durationMs: Math.round(performance.now() - start),
      }),
    );
  });

  next();
};
