import { redirect } from "next/navigation";

// A home não tem conteúdo: manda direto para o login.
// Se já estiver logado, o proxy leva do /signin para /agendamentos.
export default function Home() {
  redirect("/signin");
}
