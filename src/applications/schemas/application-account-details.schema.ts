import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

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
  @Prop({ required: true, trim: true, unique: true })
  applicationId: string;

  @Prop({ required: true, trim: true, index: true })
  referenceNumber: string;

  @Prop({ required: true, trim: true, index: true })
  userId: string;

  @Prop({ required: true, trim: true, index: true })
  userPhone: string;

  @Prop({ type: Array, required: true })
  fields: EncryptedAccountField[];
}

export const ApplicationAccountDetailsSchema = SchemaFactory.createForClass(
  ApplicationAccountDetails,
);
