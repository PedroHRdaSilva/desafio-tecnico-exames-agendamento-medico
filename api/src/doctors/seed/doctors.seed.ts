import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Doctor } from '../entities/doctor.entity.js';
import { DOCTORS } from './doctors.data.js';

@Injectable()
export class DoctorsSeed implements OnApplicationBootstrap {
  private readonly logger = new Logger(DoctorsSeed.name);

  constructor(
    @InjectModel(Doctor.name) private readonly doctorModel: Model<Doctor>,
  ) {}

  async onApplicationBootstrap() {
    await this.doctorModel.bulkWrite(
      DOCTORS.map((doctor) => ({
        updateOne: {
          filter: { _id: doctor.id },
          update: {
            $set: {
              name: doctor.name,
              crm: doctor.crm,
              // Cada linha da agenda vira um turno por dia da semana
              shifts: doctor.schedule.flatMap(({ weekdays, start, end }) =>
                weekdays.map((weekday) => ({ weekday, start, end })),
              ),
            },
          },
          upsert: true,
        },
      })),
    );

    this.logger.log(`${DOCTORS.length} médicos sincronizados`);
  }
}
