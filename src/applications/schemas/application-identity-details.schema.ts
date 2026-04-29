import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ApplicationIdentityDetailsDocument =
  HydratedDocument<ApplicationIdentityDetails>;

@Schema({ timestamps: true })
export class ApplicationIdentityDetails {
  @Prop({ required: true, trim: true, unique: true })
  applicationId: string;

  @Prop({ required: true, trim: true, index: true })
  referenceNumber: string;

  @Prop({ required: true, trim: true, index: true })
  userId: string;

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

export const ApplicationIdentityDetailsSchema = SchemaFactory.createForClass(
  ApplicationIdentityDetails,
);
