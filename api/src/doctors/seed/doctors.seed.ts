import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Doctor } from '../entities/doctor.entity.js';
import { buildDoctors } from './build-doctors.js';
import { DOCTORS } from './doctors.data.js';

@Injectable()
export class DoctorsSeed implements OnApplicationBootstrap {
  private readonly logger = new Logger(DoctorsSeed.name);

  constructor(
    @InjectModel(Doctor.name) private readonly doctorModel: Model<Doctor>,
  ) {}

  async onApplicationBootstrap() {
    const doctors = buildDoctors(DOCTORS);

    await this.doctorModel.bulkWrite(
      doctors.map((doctor) => ({
        updateOne: {
          filter: { _id: doctor.id },
          update: {
            $set: {
              name: doctor.name,
              crm: doctor.crm,
              shifts: doctor.shifts,
            },
          },
          upsert: true,
        },
      })),
    );

    this.logger.log(`${doctors.length} médicos sincronizados`);
  }
}
