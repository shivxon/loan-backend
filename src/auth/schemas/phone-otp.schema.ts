import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PhoneOtpDocument = HydratedDocument<PhoneOtp>;

@Schema({ timestamps: true })
export class PhoneOtp {
   @Prop({ required: true, type: Types.ObjectId, ref: 'User', index: true, set: (value: string | Types.ObjectId) => {
     if (typeof value === 'string' && Types.ObjectId.isValid(value)) {
       return new Types.ObjectId(value);
     }
     return value;
   }, })
   userId: Types.ObjectId;

  @Prop({ required: true, trim: true, unique: true })
  phoneNumber: string;

  @Prop({ required: true, trim: true })
  otpHash: string;

  @Prop({ required: true })
  expiresAt: Date;
}

export const PhoneOtpSchema = SchemaFactory.createForClass(PhoneOtp);

PhoneOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
