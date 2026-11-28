import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AppointmentDocument = HydratedDocument<Appointment>;

@Schema({ collection: 'appointments', timestamps: true, versionKey: false })
export class Appointment {
  @Prop({ required: true, trim: true })
  patientName: string;

  @Prop({ type: Number, required: true })
  examId: number;

  @Prop({ type: Number, required: true })
  doctorId: number;

  @Prop({ required: true })
  startAt: Date;

  // Derivado: startAt + duração do exame
  @Prop({ required: true })
  endAt: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const AppointmentSchema = SchemaFactory.createForClass(Appointment);

// A agenda sempre busca "agendamentos do médico X em um período"
AppointmentSchema.index({ doctorId: 1, startAt: 1 });
