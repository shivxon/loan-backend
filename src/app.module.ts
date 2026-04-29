import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ApplicationsModule } from './applications/applications.module';
import { AuthModule } from './auth/auth.module';
import { LoanProductsModule } from './loan-products/loan-products.module';
import { TrackingModule } from './tracking/tracking.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(
      process.env['MONGODB_URI'] ?? 'mongodb://127.0.0.1:27017/loan-db',
    ),
 
    AuthModule,
    LoanProductsModule,
    ApplicationsModule,
    TrackingModule,
  ],
})
export class AppModule { }
