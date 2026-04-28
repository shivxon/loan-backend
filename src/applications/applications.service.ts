import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth.service';
import { LoanProductsService } from '../loan-products/loan-products.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { LoanApplication } from './schemas/loan-application.schema';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectModel(LoanApplication.name)
    private readonly loanApplicationModel: Model<LoanApplication>,
    private readonly loanProductsService: LoanProductsService,
  ) {}

  async createApplication(user: AuthTokenPayload, dto: CreateApplicationDto) {
    if (!dto.consentAccepted) {
      throw new BadRequestException('Consent is required to submit an application.');
    }

    if (!dto.loanType) {
      throw new BadRequestException('Loan type is required.');
    }

    const product = await this.loanProductsService.findBySlug(dto.loanType);
    const referenceNumber = this.createReferenceNumber();

    const application = await this.loanApplicationModel.create({
      referenceNumber,
      userPhone: user.phoneNumber,
      loanType: product.slug,
      loanTitle: product.title,
      applicant: dto.applicant,
      financial: dto.financial,
      productDetails: dto.productDetails,
      address: dto.address,
      consentAccepted: dto.consentAccepted,
      status: 'submitted',
    });

    return {
      referenceNumber: application.referenceNumber,
      status: application.status,
      loanTitle: application.loanTitle,
      submittedAt: application.get('createdAt') as Date,
    };
  }

  findMine(user: AuthTokenPayload) {
    return this.loanApplicationModel
      .find({ userPhone: user.phoneNumber })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  private createReferenceNumber(): string {
    return `SL-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900,
    )}`;
  }
}
