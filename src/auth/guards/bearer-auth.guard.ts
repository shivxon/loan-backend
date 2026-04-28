import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { AuthService, AuthTokenPayload } from '../auth.service';

export interface AuthenticatedRequest extends Request {
  user: AuthTokenPayload;
}

@Injectable()
export class BearerAuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Login is required.');
    }

    request.user = this.authService.verifyToken(authorization.slice('Bearer '.length));
    return true;
  }
}
