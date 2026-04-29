import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PhoneOtpDocument = HydratedDocument<PhoneOtp>;

@Schema({ timestamps: true })
export class PhoneOtp {
  @Prop({ required: true, trim: true, index: true })
  userId: string;

  @Prop({ required: true, trim: true, unique: true })
  phoneNumber: string;

  @Prop({ required: true, trim: true })
  otpHash: string;

  @Prop({ required: true })
  expiresAt: Date;
}

export const PhoneOtpSchema = SchemaFactory.createForClass(PhoneOtp);

PhoneOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
