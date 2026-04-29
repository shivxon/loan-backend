import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ApplicationProductDetailsDocument =
  HydratedDocument<ApplicationProductDetails>;

@Schema({ timestamps: true })
export class ApplicationProductDetails {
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

export const ApplicationProductDetailsSchema = SchemaFactory.createForClass(
  ApplicationProductDetails,
);
