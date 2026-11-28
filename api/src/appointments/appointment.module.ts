import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AvailabilityModule } from '../availability/availability.module.js';
import { DoctorsModule } from '../doctors/doctors.module.js';
import { AppointmentController } from './appointment.controller.js';
import { AppointmentService } from './appointment.service.js';
import {
  Appointment,
  AppointmentSchema,
} from './entities/appointment.entity.js';

@Module({
  imports: [
    AvailabilityModule,
    DoctorsModule,
    MongooseModule.forFeature([
      { name: Appointment.name, schema: AppointmentSchema },
    ]),
  ],
  controllers: [AppointmentController],
  providers: [AppointmentService],
})
export class AppointmentModule {}
