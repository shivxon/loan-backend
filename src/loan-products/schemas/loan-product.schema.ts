import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { LoanApplicationField } from '../loan-products.data';

export type LoanProductDocument = HydratedDocument<LoanProduct>;

@Schema({ timestamps: true })
export class LoanProduct {
  @Prop({ required: true, unique: true, trim: true })
  slug: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  shortName: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ required: true, trim: true })
  maxAmount: string;

  @Prop({ required: true, trim: true })
  tenure: string;

  @Prop({ required: true, trim: true })
  rate: string;

  @Prop({ required: true, trim: true })
  badge: string;

  @Prop({ type: [String], default: [] })
  documents: string[];

  @Prop({ type: [Object], default: [] })
  applicationFields: LoanApplicationField[];
}

export const LoanProductSchema = SchemaFactory.createForClass(LoanProduct);
