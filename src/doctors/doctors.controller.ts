import { Controller, Get, Param } from '@nestjs/common';
import { DoctorsService } from './doctors.service.js';

@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctors: DoctorsService) {}

  @Get()
  list() {
    return this.doctors.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.doctors.get(id);
  }
}
