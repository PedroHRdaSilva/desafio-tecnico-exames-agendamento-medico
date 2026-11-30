import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import {
  getGetDoctorAvailabilityQueryKey,
  useGetDoctorAvailability,
} from "@/api/generated/doctors/doctors";
import type { SlotResponseDto } from "@/api/generated/model";
import { errorMessage } from "@/lib/api";

// Em que estado está a lista de horários livres
export type AvailabilityState =
  | { status: "idle" } // ainda falta escolher médico ou data
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; slots: SlotResponseDto[] };

// Busca os horários livres de um médico numa data.
// O React Query busca de novo sozinho quando o médico, a data ou o exame mudam
// (eles fazem parte da query key) e ignora respostas de buscas antigas.
export function useAvailability(
  doctorId: number | null,
  date: string,
  examId: number,
) {
  const queryClient = useQueryClient();
  const canFetch = !!doctorId && !!date;

  const query = useGetDoctorAvailability(
    doctorId ?? 0,
    { date, examId },
    { query: { enabled: canFetch } },
  );

  // Depois de agendar: marca como velha a agenda desse médico (todas as datas),
  // assim a data atual busca de novo e as outras não usam cache desatualizado
  const reload = useCallback(() => {
    if (!doctorId) return;
    // A chave começa com "/doctors/:id/availability", então pega todas as datas
    const [path] = getGetDoctorAvailabilityQueryKey(doctorId);
    queryClient.invalidateQueries({ queryKey: [path] });
  }, [doctorId, queryClient]);

  let state: AvailabilityState;
  if (!canFetch) {
    state = { status: "idle" };
  } else if (query.isPending) {
    state = { status: "loading" };
  } else if (query.isError) {
    state = {
      status: "error",
      message: errorMessage(query.error, "Não foi possível carregar a agenda."),
    };
  } else {
    state = { status: "success", slots: query.data.slots };
  }

  return { state, reload };
}
