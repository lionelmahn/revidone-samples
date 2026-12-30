import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles, RolesGuard } from '../auth/roles.guard.js';
import { validate } from '../common/validate.js';
import { DoctorsImportService } from './doctors-import.service.js';
import { DoctorsService } from './doctors.service.js';

const importSchema = z.object({
  csv: z.string().trim().min(1, 'Nội dung CSV đang trống'),
});

@Controller('doctors')
export class DoctorsController {
  constructor(
    private readonly doctors: DoctorsService,
    private readonly doctorsImport: DoctorsImportService,
  ) {}

  @Post('import')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  importCsv(@Body() body: unknown) {
    return this.doctorsImport.importCsv(validate(importSchema, body).csv);
  }

  @Get()
  list() {
    return this.doctors.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.doctors.get(id);
  }
}
