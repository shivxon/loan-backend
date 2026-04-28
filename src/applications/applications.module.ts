import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { LoanProductsModule } from '../loan-products/loan-products.module';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';
import {
  LoanApplication,
  LoanApplicationSchema,
} from './schemas/loan-application.schema';

@Module({
  imports: [
    AuthModule,
    LoanProductsModule,
    MongooseModule.forFeature([
      { name: LoanApplication.name, schema: LoanApplicationSchema },
    ]),
  ],
  controllers: [ApplicationsController],
  providers: [ApplicationsService],
})
export class ApplicationsModule {}
