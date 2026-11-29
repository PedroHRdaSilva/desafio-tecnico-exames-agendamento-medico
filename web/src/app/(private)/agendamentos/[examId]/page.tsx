"use client";

import { ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api";
import { getAvailability, getDoctors } from "@/lib/doctors";
import { getExam } from "@/lib/exams";
import type { Availability } from "@/types/availability";
import type { Doctor } from "@/types/doctor";
import type { Exam } from "@/types/exam";

import { BookingForm } from "./booking-form";
import { DatePicker } from "./date-picker";

const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

function todayInBrasilia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
}

// Dias da semana em que o médico atende (0 = domingo)
function workDays(doctor: Doctor) {
  return new Set(doctor.shifts.map((shift) => shift.weekday));
}

// Ex.: "seg, qua, sex"
function workDaysLabel(days: Set<number>) {
  return WEEKDAYS.filter((_, index) => days.has(index)).join(", ");
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

type PageData =
  | { status: "success"; exam: Exam; doctors: Doctor[] }
  | { status: "error"; message: string };

type SlotsResult =
  | { status: "success"; key: string; availability: Availability }
  | { status: "error"; key: string; message: string };

export default function AvailabilityPage() {
  const params = useParams<{ examId: string }>();
  const examId = Number(params.examId);

  const [pageData, setPageData] = useState<PageData | null>(null);
  const [doctorId, setDoctorId] = useState<number | null>(null);
  const [date, setDate] = useState(todayInBrasilia);
  const [slotsResult, setSlotsResult] = useState<SlotsResult | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  // Muda depois de agendar, para buscar a agenda de novo
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    Promise.all([getExam(examId), getDoctors()])
      .then(([exam, doctors]) => {
        if (!ignore) setPageData({ status: "success", exam, doctors });
      })
      .catch((error) => {
        if (!ignore) {
          setPageData({
            status: "error",
            message: errorMessage(error, "Não foi possível carregar o exame."),
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [examId]);

  const slotsKey = doctorId && date ? `${doctorId}-${date}-${reloadKey}` : null;

  useEffect(() => {
    if (!doctorId || !date) return;
    let ignore = false;
    const key = `${doctorId}-${date}-${reloadKey}`;

    getAvailability(doctorId, date, examId)
      .then((availability) => {
        if (!ignore) setSlotsResult({ status: "success", key, availability });
      })
      .catch((error) => {
        if (!ignore) {
          setSlotsResult({
            status: "error",
            key,
            message: errorMessage(error, "Não foi possível carregar a agenda."),
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [doctorId, date, examId, reloadKey]);

  function changeDoctor(value: string) {
    setDoctorId(value ? Number(value) : null);
    setSelectedSlot(null);
  }

  function changeDate(value: string) {
    setDate(value);
    setSelectedSlot(null);
  }

  function reloadSlots() {
    setSelectedSlot(null);
    setReloadKey((key) => key + 1);
  }

  if (!pageData) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  }

  if (pageData.status === "error") {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-sm text-destructive">{pageData.message}</p>
        <Link
          href="/agendamentos"
          className={buttonVariants({ variant: "outline" })}
        >
          Voltar para exames
        </Link>
      </div>
    );
  }

  const { exam, doctors } = pageData;
  const doctor = doctors.find((item) => item._id === doctorId);
  const doctorDays = doctor ? workDays(doctor) : undefined;
  const loadingSlots = slotsKey !== null && slotsResult?.key !== slotsKey;
  const slots =
    slotsResult?.status === "success" ? slotsResult.availability.slots : [];
  const slot = slots.find((item) => item.startAt === selectedSlot);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Link
          href="/agendamentos"
          className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Voltar para exames
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{exam.name}</h1>
          <Badge variant="outline">
            <Clock />
            {exam.durationMinutes} min
          </Badge>
        </div>
        <p className="text-muted-foreground">
          Escolha o médico e a data para ver os horários livres.
        </p>
      </div>

      <section className="flex flex-col gap-6 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="doctor">Médico</Label>
            <select
              id="doctor"
              value={doctorId ?? ""}
              onChange={(e) => changeDoctor(e.target.value)}
              className="h-10 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            >
              <option value="">Selecione um médico</option>
              {doctors.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
            {doctorDays && (
              <p className="text-xs text-muted-foreground">
                Atende: {workDaysLabel(doctorDays)}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="date">Data</Label>
            <DatePicker
              id="date"
              value={date}
              min={todayInBrasilia()}
              workDays={doctorDays}
              onChange={changeDate}
            />
          </div>
        </div>

        {!slotsKey ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Selecione um médico e uma data.
          </p>
        ) : loadingSlots ? (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {Array.from({ length: 6 }, (_, index) => (
              <li
                key={index}
                className="h-9 animate-pulse rounded-lg bg-muted"
              />
            ))}
          </ul>
        ) : slotsResult?.status === "error" ? (
          <p className="py-6 text-center text-sm text-destructive">
            {slotsResult.message}
          </p>
        ) : slots.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Nenhum horário livre nesta data.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium">Horários livres</p>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {slots.map((slot) => (
                <li key={slot.startAt}>
                  <Button
                    variant={
                      selectedSlot === slot.startAt ? "default" : "outline"
                    }
                    onClick={() => setSelectedSlot(slot.startAt)}
                    className="h-9 w-full"
                  >
                    {slot.time}
                  </Button>
                </li>
              ))}
            </ul>

            {slot && doctorId && (
              <BookingForm
                examId={examId}
                doctorId={doctorId}
                slot={slot}
                onFinish={reloadSlots}
              />
            )}
          </div>
        )}
      </section>
    </div>
  );
}
