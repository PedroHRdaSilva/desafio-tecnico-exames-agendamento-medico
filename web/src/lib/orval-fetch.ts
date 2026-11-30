import { api } from "@/lib/api";

// Mutator do Orval: todo hook gerado chama esta função.
// Ela repassa para o api(), que já envia o cookie, lança ApiError
// e redireciona quando a sessão expira (401).
export function orvalFetch<T>(url: string, options?: RequestInit): Promise<T> {
  return api<T>(url, options);
}
