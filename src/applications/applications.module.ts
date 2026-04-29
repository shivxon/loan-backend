import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { LoanProductsModule } from '../loan-products/loan-products.module';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';
import {
  ApplicationAccountDetails,
  ApplicationAccountDetailsSchema,
} from './schemas/application-account-details.schema';
import {
  ApplicationAddressDetails,
  ApplicationAddressDetailsSchema,
} from './schemas/application-address-details.schema';
import {
  ApplicationApplicantDetails,
  ApplicationApplicantDetailsSchema,
} from './schemas/application-applicant-details.schema';
import {
  ApplicationFinancialDetails,
  ApplicationFinancialDetailsSchema,
} from './schemas/application-financial-details.schema';
import {
  ApplicationIdentityDetails,
  ApplicationIdentityDetailsSchema,
} from './schemas/application-identity-details.schema';
import {
  ApplicationProductDetails,
  ApplicationProductDetailsSchema,
} from './schemas/application-product-details.schema';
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
      {
        name: ApplicationApplicantDetails.name,
        schema: ApplicationApplicantDetailsSchema,
      },
      {
        name: ApplicationIdentityDetails.name,
        schema: ApplicationIdentityDetailsSchema,
      },
      {
        name: ApplicationFinancialDetails.name,
        schema: ApplicationFinancialDetailsSchema,
      },
      {
        name: ApplicationProductDetails.name,
        schema: ApplicationProductDetailsSchema,
      },
      {
        name: ApplicationAddressDetails.name,
        schema: ApplicationAddressDetailsSchema,
      },
      {
        name: ApplicationAccountDetails.name,
        schema: ApplicationAccountDetailsSchema,
      },
    ]),
  ],
  controllers: [ApplicationsController],
  providers: [ApplicationsService],
})
export class ApplicationsModule {}
