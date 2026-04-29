import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { Model } from 'mongoose';
import { PhoneAuthDto, RefreshSessionDto, VerifyPhoneOtpDto } from './dto/phone-auth.dto';
import { AuthSession } from './schemas/auth-session.schema';
import { PhoneOtp } from './schemas/phone-otp.schema';
import { User } from './schemas/user.schema';
import { JwtService } from '@nestjs/jwt';


export interface AuthTokenPayload {
  userId: string;          // userId
  phoneNumber: string;
  sessionId: string;
  iat?: number;
  exp?: number;
}
@Injectable()
export class AuthService {
  private readonly otpTtlMs = 5 * 60 * 1000;
  private readonly sessionTtlMs = this.readSessionTtlMs();


  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(AuthSession.name) private readonly authSessionModel: Model<AuthSession>,
    @InjectModel(PhoneOtp.name) private readonly phoneOtpModel: Model<PhoneOtp>,
    private jwtService: JwtService,
  ) { }

  async requestPhoneOtp(dto: PhoneAuthDto) {
    const phoneNumber = this.validatePhoneAuthInput(dto);
    const otp = this.generateOtp();
    const expiresAt = new Date(Date.now() + this.otpTtlMs);

    const user = await this.userModel.findOneAndUpdate(
      { phoneNumber },
      {
        $set: {
          phoneNumber,
          fullName: dto.fullName?.trim() || undefined,
          mode: dto.mode,
        },
      },
      { new: true, upsert: true },
    );

    await this.phoneOtpModel.findOneAndUpdate(
      { phoneNumber },
      {
        $set: {
          userId: user.id,
          phoneNumber,
          otpHash: this.hashValue(`${phoneNumber}:${otp}`),
          expiresAt,
        },
      },
      { new: true, upsert: true },
    );

    return {
      message: `OTP sent to +91 ${phoneNumber}`,
      expiresAt: expiresAt.toISOString(),
      ...(process.env.NODE_ENV !== 'production' && { devOtp: otp }),
    };
  }

  async verifyPhoneOtp(dto: VerifyPhoneOtpDto) {
    const phoneNumber = this.validatePhoneAuthInput(dto);
    const otp = dto.otp.replace(/\D/g, '');

    if (!/^\d{6}$/.test(otp)) {
      throw new BadRequestException('Enter valid OTP');
    }

    const pendingOtp = await this.phoneOtpModel.findOne({ phoneNumber }).lean();

    if (!pendingOtp) throw new BadRequestException('Request OTP again');

    if (pendingOtp.expiresAt.getTime() < Date.now()) {
      await this.phoneOtpModel.deleteOne({ phoneNumber });
      throw new BadRequestException('OTP expired');
    }

    const expectedHash = this.hashValue(`${phoneNumber}:${otp}`);

    if (pendingOtp.otpHash !== expectedHash) {
      throw new BadRequestException('Invalid OTP');
    }

    await this.phoneOtpModel.deleteOne({ phoneNumber });

    const user = await this.userModel.findOneAndUpdate(
      { phoneNumber },
      {
        $set: {
          phoneNumber,
          fullName: dto.fullName?.trim() || undefined,
          mode: dto.mode,
          loggedInAt: new Date(),
        },
      },
      { new: true, upsert: true },
    );

    return {
      user,
      ...(await this.createSessionTokens(user.id, phoneNumber)),
    };
  }

  async refreshSession(dto: RefreshSessionDto) {
    const refreshToken = dto.refreshToken;

    const session = await this.authSessionModel.findOne({
      refreshTokenHash: this.hashValue(refreshToken),
    });

    if (!session) throw new UnauthorizedException();

    const payload = {
      sub: session.userId,
      phoneNumber: session.phoneNumber,
      sessionId: session.sessionId,
    };

    return {
      accessToken: this.jwtService.sign(payload, { expiresIn: '1hr' }),
      refreshToken,
    };
  }

  async verifyToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);

      const session = await this.authSessionModel.findOne({
        sessionId: payload.sessionId,
      });

      if (!session) throw new UnauthorizedException();

      return payload;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private async createSessionTokens(userId: string, phoneNumber: string) {
    const sessionId = randomBytes(24).toString('base64url');
    const refreshToken = randomBytes(48).toString('base64url');
    const expiresAt = new Date(Date.now() + this.sessionTtlMs);

    await this.authSessionModel.create({
      sessionId,
      userId,
      phoneNumber,
      refreshTokenHash: this.hashValue(refreshToken),
      expiresAt,
    });

    const payload = {
      sub: userId,
      phoneNumber,
      sessionId,
    };

    return {
      accessToken: this.jwtService.sign(payload, { expiresIn: '15m' }),
      refreshToken,
      sessionId,
      sessionExpiresAt: expiresAt.toISOString(),
    };
  }

  private hashValue(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }

  private validatePhoneAuthInput(dto: PhoneAuthDto): string {
    const phone = dto.phoneNumber.replace(/\D/g, '');

    if (!/^[6-9]\d{9}$/.test(phone)) {
      throw new BadRequestException('Invalid phone number');
    }

    return phone;
  }

  private generateOtp(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, '0');
  }

  private readSessionTtlMs(): number {
    return Number(process.env.AUTH_SESSION_TTL_MS) || 60 * 60 * 1000;
  }

  async logoutSession(dto: RefreshSessionDto) {
    const refreshToken = String(dto.refreshToken ?? '').trim();

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token required');
    }

    await this.authSessionModel.deleteOne({
      refreshTokenHash: this.hashValue(refreshToken),
    });

    return { success: true };
  }
}

