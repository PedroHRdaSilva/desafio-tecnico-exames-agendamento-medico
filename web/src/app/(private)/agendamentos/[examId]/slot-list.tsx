"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { AvailabilityState } from "@/hooks/use-availability";

import { BookingForm } from "./booking-form";

type SlotListProps = {
  state: AvailabilityState;
  examId: number;
  doctorId: number | null;
  // Chamado depois de agendar ou de dar conflito, para recarregar a agenda
  onBooked: () => void;
};

// Mostra a lista de horários livres em cada estado
// e o formulário de agendamento do horário escolhido
export function SlotList({ state, examId, doctorId, onBooked }: SlotListProps) {
  // startAt do horário clicado
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  if (state.status === "idle") {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Selecione um médico e uma data.
      </p>
    );
  }

  if (state.status === "loading") {
    return (
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {Array.from({ length: 6 }, (_, index) => (
          <li key={index} className="h-9 animate-pulse rounded-lg bg-muted" />
        ))}
      </ul>
    );
  }

  if (state.status === "error") {
    return (
      <p className="py-6 text-center text-sm text-destructive">
        {state.message}
      </p>
    );
  }

  if (state.slots.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Nenhum horário livre nesta data.
      </p>
    );
  }

  const slot = state.slots.find((item) => item.startAt === selectedSlot);

  function finish() {
    setSelectedSlot(null);
    onBooked();
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium">Horários livres</p>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {state.slots.map((item) => (
          <li key={item.startAt}>
            <Button
              variant={selectedSlot === item.startAt ? "default" : "outline"}
              onClick={() => setSelectedSlot(item.startAt)}
              className="h-9 w-full"
            >
              {item.time}
            </Button>
          </li>
        ))}
      </ul>

      {slot && doctorId && (
        <BookingForm
          examId={examId}
          doctorId={doctorId}
          slot={slot}
          onFinish={finish}
        />
      )}
    </div>
  );
}
