import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PhoneAuthDto, RefreshSessionDto, VerifyPhoneOtpDto } from './dto/phone-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('phone')
  requestPhoneOtp(@Body() dto: PhoneAuthDto) {
    return this.authService.requestPhoneOtp(dto);
  }

  @Post('phone/send-otp')
  sendPhoneOtp(@Body() dto: PhoneAuthDto) {
    return this.authService.requestPhoneOtp(dto);
  }

  @Post('phone/verify-otp')
  verifyPhoneOtp(@Body() dto: VerifyPhoneOtpDto) {
    return this.authService.verifyPhoneOtp(dto);
  }

  @Post('session/refresh')
  refreshSession(@Body() dto: RefreshSessionDto) {
    return this.authService.refreshSession(dto);
  }

  @Post('session/logout')
  logoutSession(@Body() dto: RefreshSessionDto) {
    return this.authService.logoutSession(dto);
  }
}
