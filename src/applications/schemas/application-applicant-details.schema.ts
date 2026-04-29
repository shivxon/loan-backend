import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ApplicationApplicantDetailsDocument =
  HydratedDocument<ApplicationApplicantDetails>;

@Schema({ timestamps: true })
export class ApplicationApplicantDetails {
  @Prop({ required: true, unique: true, type: Types.ObjectId, ref: 'LoanApplication', set: (value: string | Types.ObjectId) => {
    if (typeof value === 'string' && Types.ObjectId.isValid(value)) {
      return new Types.ObjectId(value);
    }
    return value;
  }, })
  applicationId: Types.ObjectId;

  @Prop({ required: true, trim: true, index: true })
  referenceNumber: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User', index: true , set: (value: string | Types.ObjectId) => {
    if (typeof value === 'string' && Types.ObjectId.isValid(value)) {
      return new Types.ObjectId(value);
    }
    return value;
  },})
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true, index: true })
  userPhone: string;

  @Prop({ type: Object, required: true })
  details: Record<string, string>;
}

export const ApplicationApplicantDetailsSchema = SchemaFactory.createForClass(
  ApplicationApplicantDetails,
);
