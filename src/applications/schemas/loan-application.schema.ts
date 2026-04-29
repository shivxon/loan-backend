import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type LoanApplicationDocument = HydratedDocument<LoanApplication>;

@Schema({ timestamps: true })
export class LoanApplication {
  @Prop({ required: true, unique: true })
  referenceNumber: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User', index: true , set: (value: string | Types.ObjectId) => {
    if (typeof value === 'string' && Types.ObjectId.isValid(value)) {
      return new Types.ObjectId(value);
    }
    return value;
  },})
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  userPhone: string;

  @Prop({ required: true, trim: true })
  loanType: string;

  @Prop({ required: true, trim: true })
  loanTitle: string;

  @Prop({ type: Object })
  applicant?: Record<string, string>;

  @Prop({ type: Object })
  identityDetails?: Record<string, string>;

  @Prop({ type: Object })
  financial?: Record<string, string>;

  @Prop({ type: Object })
  productDetails?: Record<string, string>;

  @Prop({ type: Object })
  address?: Record<string, string>;

  @Prop({ required: true })
  consentAccepted: boolean;

  @Prop({ type: [String], default: [] })
  faults: string[];

  @Prop({ required: true, enum: ['submitted', 'review', 'approved', 'rejected', 'faulted'] })
  status: 'submitted' | 'review' | 'approved' | 'rejected' | 'faulted';
}

export const LoanApplicationSchema = SchemaFactory.createForClass(LoanApplication);

LoanApplicationSchema.index(
  { userId: 1, loanType: 1 },
  {
    unique: true,
    partialFilterExpression: {
      userId: {$type: 'objectId' },
      loanType: { $exists: true },
    },
  },
);
