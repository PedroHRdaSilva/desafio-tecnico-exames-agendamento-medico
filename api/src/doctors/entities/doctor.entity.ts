import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { TIME_REGEX } from '../../common/time.js';

export type DoctorDocument = HydratedDocument<Doctor>;

@Schema({ _id: false })
export class Shift {
  @Prop({ required: true, min: 0, max: 6 })
  weekday: number;

  @Prop({ required: true, match: TIME_REGEX })
  start: string;

  @Prop({ required: true, match: TIME_REGEX })
  end: string;
}

export const ShiftSchema = SchemaFactory.createForClass(Shift);

@Schema({ collection: 'doctors', timestamps: true, versionKey: false })
export class Doctor {
  @Prop({ type: Number, required: true, min: 1 })
  _id: number;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, trim: true })
  crm: string;

  @Prop({ type: [ShiftSchema], default: [] })
  shifts: Shift[];

  @Prop({ type: Date, default: null, select: false })
  lockedUntil: Date | null;

  createdAt: Date;
  updatedAt: Date;
}

export const DoctorSchema = SchemaFactory.createForClass(Doctor);
