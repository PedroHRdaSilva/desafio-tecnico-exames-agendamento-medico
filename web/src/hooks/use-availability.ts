import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import {
  getGetDoctorAvailabilityQueryKey,
  useGetDoctorAvailability,
} from "@/api/generated/doctors/doctors";
import type { SlotResponseDto } from "@/api/generated/model";
import { errorMessage } from "@/lib/api";

export type AvailabilityState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; slots: SlotResponseDto[] };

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

  const reload = useCallback(() => {
    if (!doctorId) return;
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
