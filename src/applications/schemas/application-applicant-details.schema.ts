import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ApplicationApplicantDetailsDocument =
  HydratedDocument<ApplicationApplicantDetails>;

@Schema({ timestamps: true })
export class ApplicationApplicantDetails {
  @Prop({ required: true, trim: true, unique: true })
  applicationId: string;

  @Prop({ required: true, trim: true, index: true })
  referenceNumber: string;

  @Prop({ required: true, trim: true, index: true })
  userId: string;

  @Prop({ required: true, trim: true, index: true })
  userPhone: string;

  @Prop({ type: Object, required: true })
  details: Record<string, string>;
}

export const ApplicationApplicantDetailsSchema = SchemaFactory.createForClass(
  ApplicationApplicantDetails,
);
