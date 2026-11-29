import { useCallback, useEffect, useState } from "react";

import { errorMessage } from "@/lib/api";
import { getAvailability } from "@/lib/doctors";
import type { Slot } from "@/types/availability";

// Em que estado está a lista de horários livres
export type AvailabilityState =
  | { status: "idle" } // ainda falta escolher médico ou data
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; slots: Slot[] };

// Resposta guardada junto com a "chave" da busca que a gerou
type Result = { key: string } & AvailabilityState;

// Busca os horários livres de um médico numa data.
// Busca de novo sozinho quando o médico ou a data mudam, ou quando chamam reload().
export function useAvailability(
  doctorId: number | null,
  date: string,
  examId: number,
) {
  const [result, setResult] = useState<Result | null>(null);
  // Muda depois de agendar, para buscar a agenda de novo
  const [reloadKey, setReloadKey] = useState(0);

  // Identifica a busca atual. Ex.: "1-2026-12-02-0"
  const key = doctorId && date ? `${doctorId}-${date}-${reloadKey}` : null;

  useEffect(() => {
    if (!doctorId || !date) return;
    // Se o médico ou a data mudarem antes da resposta chegar,
    // a resposta antiga é ignorada
    let ignore = false;
    const requestKey = `${doctorId}-${date}-${reloadKey}`;

    getAvailability(doctorId, date, examId)
      .then((availability) => {
        if (!ignore) {
          setResult({
            key: requestKey,
            status: "success",
            slots: availability.slots,
          });
        }
      })
      .catch((error) => {
        if (!ignore) {
          setResult({
            key: requestKey,
            status: "error",
            message: errorMessage(error, "Não foi possível carregar a agenda."),
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [doctorId, date, examId, reloadKey]);

  const reload = useCallback(() => setReloadKey((value) => value + 1), []);

  // Sem médico ou data: nada para buscar.
  // Resposta de outra busca (ou nenhuma ainda): está carregando.
  let state: AvailabilityState;
  if (!key) {
    state = { status: "idle" };
  } else if (result?.key !== key) {
    state = { status: "loading" };
  } else {
    state = result;
  }

  return { state, reload };
}
