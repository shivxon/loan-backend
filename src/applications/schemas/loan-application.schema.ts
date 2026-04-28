import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type LoanApplicationDocument = HydratedDocument<LoanApplication>;

@Schema({ timestamps: true })
export class LoanApplication {
  @Prop({ required: true, unique: true })
  referenceNumber: string;

  @Prop({ required: true, trim: true })
  userPhone: string;

  @Prop({ required: true, trim: true })
  loanType: string;

  @Prop({ required: true, trim: true })
  loanTitle: string;

  @Prop({ type: Object, required: true })
  applicant: Record<string, string>;

  @Prop({ type: Object, required: true })
  financial: Record<string, string>;

  @Prop({ type: Object, required: true })
  productDetails: Record<string, string>;

  @Prop({ type: Object, required: true })
  address: Record<string, string>;

  @Prop({ required: true })
  consentAccepted: boolean;

  @Prop({ required: true, enum: ['submitted', 'review'] })
  status: 'submitted' | 'review';
}

export const LoanApplicationSchema = SchemaFactory.createForClass(LoanApplication);
