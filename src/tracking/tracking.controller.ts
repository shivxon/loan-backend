import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { AuthenticatedRequest, BearerAuthGuard } from '../auth/guards/bearer-auth.guard';
import { TrackingService } from './tracking.service';

@Controller('tracking')
@UseGuards(BearerAuthGuard)
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Get(':referenceNumber')
  trackApplication(
    @Req() request: AuthenticatedRequest,
    @Param('referenceNumber') referenceNumber: string,
  ) {
    return this.trackingService.trackApplication(request.user, referenceNumber);
  }
}
