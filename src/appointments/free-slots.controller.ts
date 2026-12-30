import { Controller, Get, Param, Query } from '@nestjs/common';
import { z } from 'zod';
import { validate } from '../common/validate.js';
import { FreeSlotsService } from './free-slots.service.js';

const querySchema = z.object({ date: z.iso.date('Ngày không hợp lệ') });

@Controller('doctors/:doctorId/free-slots')
export class FreeSlotsController {
  constructor(private readonly freeSlots: FreeSlotsService) {}

  @Get()
  list(@Param('doctorId') doctorId: string, @Query() query: unknown) {
    return this.freeSlots.list(doctorId, validate(querySchema, query).date);
  }
}
