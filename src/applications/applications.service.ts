import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { Model } from 'mongoose';
import { AuthTokenPayload } from '../auth/auth.service';
import { LoanProductsService } from '../loan-products/loan-products.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import {
  ApplicationAccountDetails,
  EncryptedAccountField,
} from './schemas/application-account-details.schema';
import { ApplicationAddressDetails } from './schemas/application-address-details.schema';
import { ApplicationApplicantDetails } from './schemas/application-applicant-details.schema';
import { ApplicationFinancialDetails } from './schemas/application-financial-details.schema';
import { ApplicationIdentityDetails } from './schemas/application-identity-details.schema';
import { ApplicationProductDetails } from './schemas/application-product-details.schema';
import {
  LoanApplication,
  LoanApplicationDocument,
} from './schemas/loan-application.schema';

type ApplicationSection =
  | 'applicant'
  | 'financial'
  | 'productDetails'
  | 'address';

interface SanitizedSection {
  details: Record<string, string>;
  accountFields: EncryptedAccountField[];
}

interface IdentityDetails {
  panEncrypted?: string;
  panLast4?: string;
  aadhaarEncrypted?: string;
  aadhaarLast4?: string;
}

@Injectable()
export class ApplicationsService {
  private readonly encryptionSecret = process.env['APPLICATION_FIELD_ENCRYPTION_KEY'] ?? 'shivam-loans-local-dev-secret';

  constructor(
    @InjectModel(LoanApplication.name)
    private readonly loanApplicationModel: Model<LoanApplication>,
    @InjectModel(ApplicationApplicantDetails.name)
    private readonly applicantDetailsModel: Model<ApplicationApplicantDetails>,
    @InjectModel(ApplicationIdentityDetails.name)
    private readonly identityDetailsModel: Model<ApplicationIdentityDetails>,
    @InjectModel(ApplicationFinancialDetails.name)
    private readonly financialDetailsModel: Model<ApplicationFinancialDetails>,
    @InjectModel(ApplicationProductDetails.name)
    private readonly productDetailsModel: Model<ApplicationProductDetails>,
    @InjectModel(ApplicationAddressDetails.name)
    private readonly addressDetailsModel: Model<ApplicationAddressDetails>,
    @InjectModel(ApplicationAccountDetails.name)
    private readonly accountDetailsModel: Model<ApplicationAccountDetails>,
    private readonly loanProductsService: LoanProductsService,
  ) { }

  async createApplication(user: AuthTokenPayload, dto: CreateApplicationDto) {
    if (!dto.consentAccepted) {
      throw new BadRequestException('Consent is required to submit an application.');
    }

    if (!dto.loanType) {
      throw new BadRequestException('Loan type is required.');
    }

    const product = await this.loanProductsService.findBySlug(dto.loanType);
    const { applicant, identityDetails } = this.secureIdentityDetails(dto.applicant ?? {});
    const applicantSection = this.secureAccountDetails('applicant', applicant);
    const financialSection = this.secureAccountDetails('financial', dto.financial ?? {});
    const productDetailsSection = this.secureAccountDetails(
      'productDetails',
      dto.productDetails ?? {},
    );
    const addressSection = this.secureAccountDetails('address', dto.address ?? {});
    const accountFields = [
      ...applicantSection.accountFields,
      ...financialSection.accountFields,
      ...productDetailsSection.accountFields,
      ...addressSection.accountFields,
    ];
    const application = await this.upsertApplication(user, product.slug, product.title, dto);
    const baseDetails = this.createLinkedDetails(application, user);

    await Promise.all([
      this.applicantDetailsModel
        .findOneAndUpdate(
          { applicationId: baseDetails.applicationId },
          { $set: { ...baseDetails, details: applicantSection.details } },
          { new: true, upsert: true },
        )
        .exec(),
      this.syncIdentityDetails(baseDetails, identityDetails),
      this.financialDetailsModel
        .findOneAndUpdate(
          { applicationId: baseDetails.applicationId },
          { $set: { ...baseDetails, details: financialSection.details } },
          { new: true, upsert: true },
        )
        .exec(),
      this.productDetailsModel
        .findOneAndUpdate(
          { applicationId: baseDetails.applicationId },
          { $set: { ...baseDetails, details: productDetailsSection.details } },
          { new: true, upsert: true },
        )
        .exec(),
      this.addressDetailsModel
        .findOneAndUpdate(
          { applicationId: baseDetails.applicationId },
          { $set: { ...baseDetails, details: addressSection.details } },
          { new: true, upsert: true },
        )
        .exec(),
      this.syncAccountDetails(baseDetails, accountFields),
    ]);

    return {
      referenceNumber: application.referenceNumber,
      status: application.status,
      loanTitle: application.loanTitle,
      submittedAt: application.get('createdAt') as Date,
      updatedAt: application.get('updatedAt') as Date,
    };
  }

  findMine(user: AuthTokenPayload) {
    return this.loanApplicationModel
      .find({ userPhone: user.phoneNumber })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  private async upsertApplication(
    user: AuthTokenPayload,
    loanType: string,
    loanTitle: string,
    dto: CreateApplicationDto,
  ) {
    const existingApplication =
      (await this.loanApplicationModel
        .findOne({ userId: user.userId, loanType })
        .sort({ updatedAt: -1, createdAt: -1 })
        .exec()) ??
      (await this.loanApplicationModel
        .findOne({ userPhone: user.phoneNumber, loanType })
        .sort({ updatedAt: -1, createdAt: -1 })
        .exec());

    const applicationUpdate = {
      userId: user.userId,
      userPhone: user.phoneNumber,
      loanType,
      loanTitle,
      consentAccepted: dto.consentAccepted,
      status: 'submitted' as const,
    };

    if (!existingApplication) {
      return this.loanApplicationModel.create({
        referenceNumber: this.createReferenceNumber(),
        ...applicationUpdate,
      });
    }

    existingApplication.set(applicationUpdate);
    existingApplication.set('applicant', undefined);
    existingApplication.set('identityDetails', undefined);
    existingApplication.set('financial', undefined);
    existingApplication.set('productDetails', undefined);
    existingApplication.set('address', undefined);

    return existingApplication.save();
  }

  private createLinkedDetails(
    application: LoanApplicationDocument,
    user: AuthTokenPayload,
  ) {
    return {
      applicationId: application.id,
      referenceNumber: application.referenceNumber,
      userId: user.userId,
      userPhone: user.phoneNumber,
    };
  }

  private createReferenceNumber(): string {
    return `SL-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900,
    )}`;
  }

  private secureIdentityDetails(applicant: Record<string, string>) {
    const securedApplicant = { ...applicant };
    const identityDetails: IdentityDetails = {};

    const panNumber = securedApplicant['panNumber']?.trim().toUpperCase();
    const aadhaarNumber = (
      securedApplicant['aadhaarNumber'] ?? securedApplicant['aadharNumber'] ?? ''
    ).replace(/\D/g, '');

    delete securedApplicant['panNumber'];
    delete securedApplicant['aadhaarNumber'];
    delete securedApplicant['aadharNumber'];

    if (panNumber) {
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber)) {
        throw new BadRequestException('Enter a valid PAN number.');
      }

      identityDetails.panEncrypted = this.encryptSensitiveValue(panNumber);
      identityDetails.panLast4 = panNumber.slice(5, 9);
    }

    if (aadhaarNumber) {
      if (!/^\d{12}$/.test(aadhaarNumber)) {
        throw new BadRequestException('Enter a valid 12 digit Aadhaar number.');
      }

      identityDetails.aadhaarEncrypted = this.encryptSensitiveValue(aadhaarNumber);
      identityDetails.aadhaarLast4 = aadhaarNumber.slice(-4);
    }

    return {
      applicant: securedApplicant,
      identityDetails:
        Object.keys(identityDetails).length > 0 ? identityDetails : undefined,
    };
  }

  private secureAccountDetails(
    section: ApplicationSection,
    details: Record<string, string>,
  ): SanitizedSection {
    return Object.entries(details).reduce<SanitizedSection>(
      (sectionDetails, [fieldName, rawValue]) => {
        const value = String(rawValue ?? '').trim();

        if (this.isAccountDetailField(fieldName, value)) {
          const accountNumber = value.replace(/\D/g, '');

          sectionDetails.accountFields.push({
            section,
            fieldName,
            encryptedValue: this.encryptSensitiveValue(accountNumber),
            last4: accountNumber.slice(-4),
          });

          return sectionDetails;
        }

        sectionDetails.details[fieldName] = rawValue;
        return sectionDetails;
      },
      { details: {}, accountFields: [] },
    );
  }

  private isAccountDetailField(fieldName: string, value: string): boolean {
    const normalizedFieldName = fieldName.toLowerCase();
    const digitCount = value.replace(/\D/g, '').length;
    const looksLikeAccountField =
      normalizedFieldName.includes('account') ||
      normalizedFieldName.includes('bankaccount') ||
      normalizedFieldName.includes('accountnumber');

    return looksLikeAccountField && digitCount >= 6;
  }

  private async syncIdentityDetails(
    baseDetails: ReturnType<ApplicationsService['createLinkedDetails']>,
    identityDetails?: IdentityDetails,
  ) {
    if (!identityDetails) {
      await this.identityDetailsModel
        .deleteOne({ applicationId: baseDetails.applicationId })
        .exec();
      return;
    }

    await this.identityDetailsModel
      .findOneAndUpdate(
        { applicationId: baseDetails.applicationId },
        { $set: { ...baseDetails, ...identityDetails } },
        { new: true, upsert: true },
      )
      .exec();
  }

  private async syncAccountDetails(
    baseDetails: ReturnType<ApplicationsService['createLinkedDetails']>,
    accountFields: EncryptedAccountField[],
  ) {
    if (accountFields.length === 0) {
      await this.accountDetailsModel
        .deleteOne({ applicationId: baseDetails.applicationId })
        .exec();
      return;
    }

    await this.accountDetailsModel
      .findOneAndUpdate(
        { applicationId: baseDetails.applicationId },
        { $set: { ...baseDetails, fields: accountFields } },
        { new: true, upsert: true },
      )
      .exec();
  }

  private encryptSensitiveValue(value: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.encryptionKey(), iv);
    const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();

    return [
      'v1',
      iv.toString('base64url'),
      authTag.toString('base64url'),
      encrypted.toString('base64url'),
    ].join(':');
  }

  private encryptionKey(): Buffer {
    return createHash('sha256').update(this.encryptionSecret).digest();
  }

  private decryptSensitiveValue(encryptedValue: string, secret: string): string {
    const [version, ivBase64, authTagBase64, dataBase64] = encryptedValue.split(':');

    const iv = Buffer.from(ivBase64, 'base64url');
    const authTag = Buffer.from(authTagBase64, 'base64url');
    const encryptedData = Buffer.from(dataBase64, 'base64url');

    const key = createHash('sha256').update(secret).digest();

    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encryptedData),
      decipher.final(),
    ]);

    return decrypted.toString('utf8');
  }
}
