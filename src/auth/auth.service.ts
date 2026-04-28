import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Model } from 'mongoose';
import { PhoneAuthDto } from './dto/phone-auth.dto';
import { User } from './schemas/user.schema';

export interface AuthTokenPayload {
  phoneNumber: string;
  issuedAt: string;
}

@Injectable()
export class AuthService {
  private readonly tokenSecret =
    process.env['AUTH_TOKEN_SECRET'] ?? 'shivam-loans-local-dev-secret';

  constructor(@InjectModel(User.name) private readonly userModel: Model<User>) {}

  async authenticateWithPhone(dto: PhoneAuthDto) {
    const phoneNumber = dto.phoneNumber.replace(/\D/g, '');

    if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
      throw new BadRequestException('Enter a valid 10 digit Indian mobile number.');
    }

    if (dto.mode === 'signup' && (!dto.fullName || dto.fullName.trim().length < 2)) {
      throw new BadRequestException('Full name is required for signup.');
    }

    const loggedInAt = new Date();
    const user = await this.userModel
      .findOneAndUpdate(
        { phoneNumber },
        {
          $set: {
            phoneNumber,
            fullName: dto.fullName?.trim() || undefined,
            mode: dto.mode,
            loggedInAt,
          },
        },
        { new: true, upsert: true },
      )
      .lean()
      .exec();

    return {
      user,
      accessToken: this.issueToken({
        phoneNumber,
        issuedAt: loggedInAt.toISOString(),
      }),
    };
  }

  verifyToken(token: string): AuthTokenPayload {
    const [payload, signature] = token.split('.');

    if (!payload || !signature) {
      throw new UnauthorizedException('Invalid authentication token.');
    }

    const expectedSignature = this.sign(payload);

    if (!this.signaturesMatch(signature, expectedSignature)) {
      throw new UnauthorizedException('Invalid authentication token.');
    }

    try {
      return JSON.parse(Buffer.from(payload, 'base64url').toString()) as AuthTokenPayload;
    } catch {
      throw new UnauthorizedException('Invalid authentication token.');
    }
  }

  private issueToken(payload: AuthTokenPayload): string {
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
    return `${encodedPayload}.${this.sign(encodedPayload)}`;
  }

  private sign(value: string): string {
    return createHmac('sha256', this.tokenSecret).update(value).digest('base64url');
  }

  private signaturesMatch(actual: string, expected: string): boolean {
    const actualBuffer = Buffer.from(actual);
    const expectedBuffer = Buffer.from(expected);

    return (
      actualBuffer.length === expectedBuffer.length &&
      timingSafeEqual(actualBuffer, expectedBuffer)
    );
  }
}
