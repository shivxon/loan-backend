import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TrackingController } from './tracking.controller';
import { TrackingService } from './tracking.service';
import { LoanApplication, LoanApplicationSchema } from '../applications/schemas/loan-application.schema';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: LoanApplication.name, schema: LoanApplicationSchema },
    ]),
    AuthModule
  ],
  controllers: [TrackingController],
  providers: [TrackingService],
})
export class TrackingModule {}
