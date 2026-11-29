import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Doctor, DoctorDocument } from './entities/doctor.entity.js';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectModel(Doctor.name) private readonly doctorModel: Model<Doctor>,
  ) {}

  async findAll(): Promise<DoctorDocument[]> {
    return this.doctorModel.find().sort({ _id: 1 });
  }

  async findOne(id: number): Promise<DoctorDocument> {
    const doctor = await this.doctorModel.findById(id);

    if (!doctor) {
      throw new NotFoundException('Médico não encontrado');
    }

    return doctor;
  }
}
