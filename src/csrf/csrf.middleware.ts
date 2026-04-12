import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import * as crypto from "crypto";

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  private static readonly COOKIE_NAME = "csrf-token";
  private static readonly HEADER_NAME = "x-csrf-token";
  private static readonly SAFE_METHODS = new Set([
    "GET",
    "HEAD",
    "OPTIONS",
    "TRACE",
  ]);

  use(req: Request, res: Response, next: NextFunction) {
    // Skip for safe (read-only) methods
    if (CsrfMiddleware.SAFE_METHODS.has(req.method)) {
      this.ensureCsrfCookie(res);
      return next();
    }

    // Skip if the request uses Bearer token auth (API clients / mobile)
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      return next();
    }

    // Skip if no cookies at all — pure API client, not a browser session
    if (!req.headers.cookie) {
      return next();
    }

    // For cookie-based sessions, verify the CSRF token
    const cookieToken = this.getCookieValue(req, CsrfMiddleware.COOKIE_NAME);
    const headerToken = req.headers[CsrfMiddleware.HEADER_NAME] as string;

    if (!cookieToken || !headerToken || cookieToken !== headerToken) {
      res.status(403).json({ message: "Invalid CSRF token" });
      return;
    }

    next();
  }

  private ensureCsrfCookie(res: Response): void {
    const token = crypto.randomBytes(32).toString("hex");
    res.cookie(CsrfMiddleware.COOKIE_NAME, token, {
      httpOnly: false, // Readable by JS to include in header
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
  }

  private getCookieValue(req: Request, name: string): string | undefined {
    const cookies = req.headers.cookie;
    if (!cookies) return undefined;

    const match = cookies
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${name}=`));

    return match?.split("=")[1];
  }
}
