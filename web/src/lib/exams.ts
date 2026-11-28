import { api } from "@/lib/api";
import type { Exam } from "@/types/exam";

export function getExams(search?: string) {
  const params = new URLSearchParams();
  const term = search?.trim();

  if (term) {
    params.set("search", term);
  }

  const query = params.size ? `?${params}` : "";
  return api<Exam[]>(`/exams${query}`);
}

export function getExam(id: number) {
  return api<Exam>(`/exams/${id}`);
}
