"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { ApiError } from "@/lib/api";
import { createAppointment } from "@/lib/appointments";
import type { Slot } from "@/types/availability";

type BookingFormProps = {
  examId: number;
  doctorId: number;
  slot: Slot;
  // Chamado depois de agendar ou de dar conflito, para recarregar a agenda
  onFinish: () => void;
};

export function BookingForm({
  examId,
  doctorId,
  slot,
  onFinish,
}: BookingFormProps) {
  const { user } = useAuth();
  // Já começa com o nome do usuário logado
  const [patientName, setPatientName] = useState(user.name);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = patientName.trim();
    if (!name) {
      toast.error("Informe o nome do paciente.");
      return;
    }

    setSubmitting(true);
    try {
      await createAppointment({
        patientName: name,
        examId,
        doctorId,
        startAt: slot.startAt,
      });
      toast.success(`Exame agendado para as ${slot.time}.`);
      onFinish();
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // Alguém pegou o horário antes: avisa e recarrega a agenda
        toast.error(error.message);
        onFinish();
      } else {
        toast.error(
          error instanceof ApiError
            ? error.message
            : "Não foi possível agendar o exame.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-lg border bg-background p-4"
    >
      <p className="text-sm">
        Horário escolhido: <span className="font-medium">{slot.time}</span>
      </p>

      <div className="flex flex-col gap-2">
        <Label htmlFor="patientName">Nome do paciente</Label>
        <Input
          id="patientName"
          value={patientName}
          onChange={(e) => setPatientName(e.target.value)}
          maxLength={100}
          className="h-10"
        />
      </div>

      <Button type="submit" disabled={submitting} className="h-10 sm:w-fit">
        {submitting ? "Agendando..." : "Confirmar agendamento"}
      </Button>
    </form>
  );
}
