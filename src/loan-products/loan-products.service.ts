import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { LOAN_PRODUCTS } from './loan-products.data';
import { LoanProduct } from './schemas/loan-product.schema';

@Injectable()
export class LoanProductsService implements OnModuleInit {
  constructor(
    @InjectModel(LoanProduct.name) private readonly loanProductModel: Model<LoanProduct>,
  ) {}

  async onModuleInit(): Promise<void> {
    await Promise.all(
      LOAN_PRODUCTS.map((product) =>
        this.loanProductModel.updateOne(
          { slug: product.slug },
          { $set: product },
          { upsert: true },
        ),
      ),
    );
  }

  findAll() {
    return this.loanProductModel.find().sort({ title: 1 }).lean().exec();
  }

  async findBySlug(slug: string) {
    const product = await this.loanProductModel.findOne({ slug }).lean().exec();

    if (!product) {
      throw new NotFoundException('Loan product not found.');
    }

    return product;
  }
}
