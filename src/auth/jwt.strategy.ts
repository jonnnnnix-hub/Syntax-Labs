import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";

interface CachedUser {
  data: { id: string; email: string; name: string; role: string };
  expiresAt: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private static readonly CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
  private readonly userCache = new Map<string, CachedUser>();

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    const jwtSecret = config.get<string>("JWT_SECRET");
    if (!jwtSecret) {
      throw new Error("JWT_SECRET environment variable is required");
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtSecret,
    });
  }

  async validate(payload: { sub: string; email: string }) {
    const now = Date.now();
    const cached = this.userCache.get(payload.sub);
    if (cached && cached.expiresAt > now) {
      return cached.data;
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true },
    });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    this.userCache.set(payload.sub, {
      data: user,
      expiresAt: now + JwtStrategy.CACHE_TTL_MS,
    });

    // Prune expired entries periodically
    if (this.userCache.size > 1000) {
      for (const [key, entry] of this.userCache) {
        if (entry.expiresAt <= now) {
          this.userCache.delete(key);
        }
      }
    }

    return user;
  }
}
