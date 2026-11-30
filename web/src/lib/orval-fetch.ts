import { api } from "@/lib/api";

export function orvalFetch<T>(url: string, options?: RequestInit): Promise<T> {
  return api<T>(url, options);
}
