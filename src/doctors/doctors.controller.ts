import { Controller, Get, Param, Query } from '@nestjs/common';
import { z } from 'zod';
import { validate } from '../common/validate.js';
import { DoctorsService } from './doctors.service.js';

const searchSchema = z.object({
  q: z.string().trim().max(100, 'Từ khóa tối đa 100 ký tự').default(''),
});

@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctors: DoctorsService) {}

  @Get()
  list(@Query() query: unknown) {
    return this.doctors.list(validate(searchSchema, query).q);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.doctors.get(id);
  }
}
