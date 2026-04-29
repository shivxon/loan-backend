import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AuthSessionDocument = HydratedDocument<AuthSession>;

@Schema({ timestamps: true })
export class AuthSession {
  @Prop({ required: true, trim: true, unique: true, sparse: true })
  sessionId: string;

  @Prop({ required: true, trim: true, index: true })
  userId: string;

  @Prop({ required: true, trim: true, index: true })
  phoneNumber: string;

  @Prop({ required: true, trim: true, unique: true })
  refreshTokenHash: string;

  @Prop({ required: true })
  expiresAt: Date;

  @Prop()
  lastRefreshedAt?: Date;
}

export const AuthSessionSchema = SchemaFactory.createForClass(AuthSession);

AuthSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
