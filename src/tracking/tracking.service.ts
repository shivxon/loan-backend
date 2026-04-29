import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth.service';
import { LoanApplication } from '../applications/schemas/loan-application.schema';

@Injectable()
export class TrackingService {
  constructor(
    @InjectModel(LoanApplication.name)
    private readonly loanApplicationModel: Model<LoanApplication>,
  ) { }

  async trackApplication(user: AuthTokenPayload, referenceNumber: string) {
    const application = await this.loanApplicationModel
      .findOne({
        referenceNumber,
        $or: [{ userId: user.userId }, { userPhone: user.phoneNumber }],
      })
      .lean()
      .exec();

    if (!application) {
      throw new NotFoundException('Application not found or access denied.');
    }

    // Mask reference number except last 4 digits
    // const maskedRef = application.referenceNumber.replace(/.(?=.{4})/g, '*');

    // Mask user phone except last 4 digits
    const maskedPhone = application.userPhone.replace(/.(?=.{4})/g, '*');

    return {
      referenceNumber: application.referenceNumber,
      status: application.status,
      faults: application.faults || [],
      loanType: application.loanType,
      loanTitle: application.loanTitle,
      userPhone: maskedPhone,
      submittedAt: (application as any).createdAt as Date,
      updatedAt: (application as any).updatedAt as Date,
    };
  }
}
