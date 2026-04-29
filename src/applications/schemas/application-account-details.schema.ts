import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export interface EncryptedAccountField {
  section: string;
  fieldName: string;
  encryptedValue: string;
  last4: string;
}

export type ApplicationAccountDetailsDocument =
  HydratedDocument<ApplicationAccountDetails>;

@Schema({ timestamps: true })
export class ApplicationAccountDetails {
  @Prop({ required: true, unique: true, type: Types.ObjectId, ref: 'LoanApplication',set: (value: string | Types.ObjectId) => {
    if (typeof value === 'string' && Types.ObjectId.isValid(value)) {
      return new Types.ObjectId(value);
    }
    return value;
  }, })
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

  @Prop({ type: Array, required: true })
  fields: EncryptedAccountField[];
}

export const ApplicationAccountDetailsSchema = SchemaFactory.createForClass(
  ApplicationAccountDetails,
);
