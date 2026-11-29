"use client";

import { Clock, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import { ApiError } from "@/lib/api";
import { getExams } from "@/lib/exams";
import { cn } from "@/lib/utils/utils";
import type { Exam } from "@/types/exam";

type ExamsResult =
  | { status: "success"; search: string; exams: Exam[] }
  | { status: "error"; search: string; message: string };

export default function ExamsPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [examsResult, setExamsResult] = useState<ExamsResult | null>(null);

  useEffect(() => {
    let ignore = false;

    getExams(debouncedSearch)
      .then((exams) => {
        if (!ignore) {
          setExamsResult({ status: "success", search: debouncedSearch, exams });
        }
      })
      .catch((error) => {
        if (!ignore) {
          setExamsResult({
            status: "error",
            search: debouncedSearch,
            message:
              error instanceof ApiError
                ? error.message
                : "Não foi possível carregar os exames.",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearch]);

  const loadingExams =
    search !== debouncedSearch || examsResult?.search !== debouncedSearch;
  const exams = examsResult?.status === "success" ? examsResult.exams : [];

  return (
    // Altura máxima = tela - header (4rem) - padding do main (4rem).
    // Assim a lista rola dentro do card, e não a página toda.
    <div className="flex max-h-[calc(100dvh-8rem)] flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Exames</h1>
        <p className="text-muted-foreground">
          Busque o exame que você deseja agendar.
        </p>
      </div>

      <section className="flex min-h-0 flex-col gap-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar exame (ex.: raio x, ressonância...)"
            className="h-10 pl-9"
            aria-label="Buscar exame"
          />
        </div>

        {loadingExams && exams.length === 0 ? (
          <ul
            className="grid gap-2 sm:grid-cols-2"
            aria-label="Carregando exames"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <li
                key={index}
                className="h-12 animate-pulse rounded-lg bg-muted"
              />
            ))}
          </ul>
        ) : exams.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Nenhum exame encontrado para “{search}”.
          </p>
        ) : (
          <ul
            aria-busy={loadingExams}
            className={cn(
              "grid min-h-0 gap-2 overflow-y-auto pr-1 transition-opacity sm:grid-cols-2",
              loadingExams && "opacity-60",
            )}
          >
            {exams.map((item) => (
              <li key={item._id}>
                <Link
                  href={`/agendamentos/${item._id}`}
                  className="flex items-center gap-3 rounded-lg border bg-background p-3 text-sm transition-colors hover:bg-muted"
                >
                  <span className="flex-1 font-medium">{item.name}</span>
                  <Badge variant="outline">
                    <Clock />
                    {item.durationMinutes} min
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
