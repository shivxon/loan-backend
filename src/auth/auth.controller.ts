import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PhoneAuthDto } from './dto/phone-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('phone')
  authenticateWithPhone(@Body() dto: PhoneAuthDto) {
    return this.authService.authenticateWithPhone(dto);
  }
}
