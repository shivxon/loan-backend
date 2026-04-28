import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, trim: true })
  phoneNumber: string;

  @Prop({ trim: true })
  fullName?: string;

  @Prop({ required: true, enum: ['login', 'signup'] })
  mode: 'login' | 'signup';

  @Prop({ required: true })
  loggedInAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
