import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ApplicationIdentityDetailsDocument =
  HydratedDocument<ApplicationIdentityDetails>;

@Schema({ timestamps: true })
export class ApplicationIdentityDetails {
  @Prop({ required: true, unique: true, type: Types.ObjectId, ref: 'LoanApplication' ,set: (value: string | Types.ObjectId) => {
    if (typeof value === 'string' && Types.ObjectId.isValid(value)) {
      return new Types.ObjectId(value);
    }
    return value;
  },})
  applicationId: Types.ObjectId;

  @Prop({ required: true, trim: true, index: true })
  referenceNumber: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User', index: true, set: (value: string | Types.ObjectId) => {
    if (typeof value === 'string' && Types.ObjectId.isValid(value)) {
      return new Types.ObjectId(value);
    }
    return value;
  }, })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true, index: true })
  userPhone: string;

  @Prop({ trim: true })
  panEncrypted?: string;

  @Prop({ trim: true })
  panLast4?: string;

  @Prop({ trim: true })
  aadhaarEncrypted?: string;

  @Prop({ trim: true })
  aadhaarLast4?: string;
}

export const ApplicationIdentityDetailsSchema =
  SchemaFactory.createForClass(ApplicationIdentityDetails);