import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AppointmentDocument = HydratedDocument<Appointment>;

@Schema({ collection: 'appointments', timestamps: true, versionKey: false })
export class Appointment {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  patientId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  patientName: string;

  @Prop({ type: Number, required: true })
  examId: number;

  @Prop({ type: Number, required: true })
  doctorId: number;

  @Prop({ type: Number, required: true })
  durationMinutes: number;

  @Prop({ type: Date, required: true })
  startAt: Date;

  @Prop({ type: Date, required: true })
  endAt: Date;

  @Prop({ type: [Date], required: true })
  blocks: Date[];

  createdAt: Date;
  updatedAt: Date;
}

export const AppointmentSchema = SchemaFactory.createForClass(Appointment);

AppointmentSchema.index({ doctorId: 1, startAt: 1 });

// Impede sobreposição: dois agendamentos do mesmo médico não podem
// ter um bloco em comum. Se dois pedidos chegarem juntos para horários
// que se cruzam, o banco grava um e recusa o outro (erro 11000).
AppointmentSchema.index({ doctorId: 1, blocks: 1 }, { unique: true });
