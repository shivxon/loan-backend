import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthSession, AuthSessionSchema } from './schemas/auth-session.schema';
import { PhoneOtp, PhoneOtpSchema } from './schemas/phone-otp.schema';
import { User, UserSchema } from './schemas/user.schema';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: AuthSession.name, schema: AuthSessionSchema },
      { name: PhoneOtp.name, schema: PhoneOtpSchema },
    ]),
       JwtModule.register({
          secret: process.env.JWT_SECRET || 'super-secret',
          signOptions: {
            expiresIn: '15m', // access token
          },
        }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
