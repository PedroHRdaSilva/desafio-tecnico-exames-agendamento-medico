"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateAppointment } from "@/api/generated/appointments/appointments";
import type { SlotResponseDto } from "@/api/generated/model";
import { useAuth } from "@/contexts/auth-context";
import { ApiError } from "@/lib/api";

type ConfirmAppointmentFormProps = {
  examId: number;
  doctorId: number;
  slot: SlotResponseDto;
  onFinish: () => void;
};

export function ConfirmAppointmentForm({
  examId,
  doctorId,
  slot,
  onFinish,
}: ConfirmAppointmentFormProps) {
  const { user } = useAuth();

  const [patientName, setPatientName] = useState(user.name);
  const { mutate, isPending } = useCreateAppointment();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = patientName.trim();
    if (!name) {
      toast.error("Informe o nome do paciente.");
      return;
    }

    mutate(
      { data: { patientName: name, examId, doctorId, startAt: slot.startAt } },
      {
        onSuccess: () => {
          toast.success(`Exame agendado para as ${slot.time}.`);
          onFinish();
        },
        onError: (error: unknown) => {
          if (error instanceof ApiError && error.status === 409) {
            toast.error(error.message);
            onFinish();
          } else {
            toast.error(
              error instanceof ApiError
                ? error.message
                : "Não foi possível agendar o exame.",
            );
          }
        },
      },
    );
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

      <Button type="submit" disabled={isPending} className="h-10 sm:w-fit">
        {isPending ? "Agendando..." : "Confirmar agendamento"}
      </Button>
    </form>
  );
}
