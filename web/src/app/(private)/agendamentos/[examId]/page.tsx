"use client";

import { ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAvailability } from "@/hooks/use-availability";
import { errorMessage } from "@/lib/api";
import {
  todayInBrasilia,
  workDays,
  workDaysLabel,
} from "@/lib/doctor-schedule";
import { getDoctors } from "@/lib/doctors";
import { getExam } from "@/lib/exams";
import type { Doctor } from "@/types/doctor";
import type { Exam } from "@/types/exam";

import { DatePicker } from "./date-picker";
import { SlotList } from "./slot-list";

type PageData =
  | { status: "success"; exam: Exam; doctors: Doctor[] }
  | { status: "error"; message: string };

export default function AvailabilityPage() {
  const params = useParams<{ examId: string }>();
  const examId = Number(params.examId);

  const [pageData, setPageData] = useState<PageData | null>(null);

  const [doctorId, setDoctorId] = useState<number | null>(null);
  const [date, setDate] = useState(todayInBrasilia);

  const { state: slotsState, reload } = useAvailability(doctorId, date, examId);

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
              onChange={(e) =>
                setDoctorId(e.target.value ? Number(e.target.value) : null)
              }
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
              onChange={setDate}
            />
          </div>
        </div>

        <SlotList
          key={`${doctorId}-${date}`}
          state={slotsState}
          examId={examId}
          doctorId={doctorId}
          onBooked={reload}
        />
      </section>
    </div>
  );
}
