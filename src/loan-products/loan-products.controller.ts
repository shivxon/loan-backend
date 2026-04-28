import { Controller, Get, Param } from '@nestjs/common';
import { LoanProductsService } from './loan-products.service';

@Controller('loan-products')
export class LoanProductsController {
  constructor(private readonly loanProductsService: LoanProductsService) {}

  @Get()
  findAll() {
    return this.loanProductsService.findAll();
  }

  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.loanProductsService.findBySlug(slug);
  }
}
