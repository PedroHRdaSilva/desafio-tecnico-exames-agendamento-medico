"use client";

import { Popover } from "@base-ui/react/popover";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";

import { Calendar } from "@/components/ui/calendar";

// "2026-12-02" -> Date (meia-noite local). O calendário trabalha com Date.
function toDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Date -> "2026-12-02", o formato que a API espera
function toKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

type DatePickerProps = {
  id?: string;
  value: string; // "YYYY-MM-DD"
  min: string; // "YYYY-MM-DD", dias antes ficam bloqueados
  // Dias da semana em que o médico atende (0 = domingo). Os outros ficam bloqueados.
  workDays?: Set<number>;
  onChange: (value: string) => void;
};

export function DatePicker({
  id,
  value,
  min,
  workDays,
  onChange,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = toDate(value);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        id={id}
        className="flex h-10 w-full items-center gap-2 rounded-lg border border-input bg-transparent px-2.5 text-left text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      >
        <CalendarIcon className="size-4 text-muted-foreground" />
        <span className="capitalize">
          {selected.toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </span>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner sideOffset={4} align="start" className="z-50">
          <Popover.Popup className="rounded-xl bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10">
            <Calendar
              mode="single"
              required
              selected={selected}
              defaultMonth={selected}
              disabled={[
                { before: toDate(min) },
                (date) => !!workDays && !workDays.has(date.getDay()),
              ]}
              onSelect={(date) => {
                onChange(toKey(date));
                setOpen(false);
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
