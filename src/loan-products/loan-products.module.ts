import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LoanProductsController } from './loan-products.controller';
import { LoanProductsService } from './loan-products.service';
import { LoanProduct, LoanProductSchema } from './schemas/loan-product.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: LoanProduct.name, schema: LoanProductSchema },
    ]),
  ],
  controllers: [LoanProductsController],
  providers: [LoanProductsService],
  exports: [LoanProductsService],
})
export class LoanProductsModule {}
