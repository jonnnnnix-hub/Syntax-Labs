import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import * as crypto from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { SignupDto } from "./dto/signup.dto";
import { LoginDto } from "./dto/login.dto";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private static readonly REFRESH_TOKEN_EXPIRY_DAYS = 7;

  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    try {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (existingUser) {
        throw new ConflictException("Email already registered");
      }

      const hashedPassword = await bcrypt.hash(dto.password, 10);

      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          name: dto.name,
          preferences: {
            create: {
              successRateThreshold: 65,
              pushEnabled: true,
              newPicksNotify: true,
              portfolioAlertsNotify: true,
            },
          },
        },
      });

      this.logger.log(`User registered: ${user.id}`);

      const accessToken = this.jwt.sign({ sub: user.id, email: user.email });
      const refreshToken = await this.generateRefreshToken(user.id);

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      };
    } catch (error) {
      this.logger.error(`Signup error: ${error.message}`);
      throw error;
    }
  }

  async login(dto: LoginDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (!user) {
        throw new UnauthorizedException("Invalid credentials");
      }

      const isPasswordValid = await bcrypt.compare(dto.password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException("Invalid credentials");
      }

      this.logger.log(`User logged in: ${user.id}`);

      const accessToken = this.jwt.sign({ sub: user.id, email: user.email });
      const refreshToken = await this.generateRefreshToken(user.id);

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      };
    } catch (error) {
      this.logger.error(`Login error: ${error.message}`);
      throw error;
    }
  }

  async refreshAccessToken(refreshToken: string) {
    const stored = await this.prisma.refreshtoken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!stored) {
      throw new UnauthorizedException("Invalid refresh token");
    }

    if (stored.expiresAt < new Date()) {
      await this.prisma.refreshtoken.delete({ where: { id: stored.id } });
      throw new UnauthorizedException("Refresh token expired");
    }

    // Rotate: delete the old token and issue a new pair
    await this.prisma.refreshtoken.delete({ where: { id: stored.id } });

    const newAccessToken = this.jwt.sign({
      sub: stored.user.id,
      email: stored.user.email,
    });
    const newRefreshToken = await this.generateRefreshToken(stored.user.id);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      await this.prisma.refreshtoken.deleteMany({
        where: { token: refreshToken, userId },
      });
    } else {
      // Revoke all refresh tokens for the user
      await this.prisma.refreshtoken.deleteMany({
        where: { userId },
      });
    }

    return { success: true };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    return { user };
  }

  private async generateRefreshToken(userId: string): Promise<string> {
    const token = crypto.randomBytes(64).toString("hex");
    const expiresAt = new Date();
    expiresAt.setDate(
      expiresAt.getDate() + AuthService.REFRESH_TOKEN_EXPIRY_DAYS,
    );

    await this.prisma.refreshtoken.create({
      data: { userId, token, expiresAt },
    });

    return token;
  }
}
