import { defineConfig } from "orval";

export default defineConfig({
  api: {
    // Swagger gerado pela API Nest (precisa estar rodando)
    input: "http://localhost:3333/docs-json",
    output: {
      // Um arquivo por tag do Swagger (doctors, exams, appointments...)
      mode: "tags-split",
      target: "src/api/generated",
      // Tipos (DTOs e respostas) numa pasta separada
      schemas: "src/api/generated/model",
      client: "react-query",
      httpClient: "fetch",
      // Apaga a pasta antes de gerar, para não sobrar arquivo velho
      clean: true,
      override: {
        mutator: {
          path: "src/lib/orval-fetch.ts",
          name: "orvalFetch",
        },
        fetch: {
          // O hook devolve só o corpo da resposta, sem { data, status, headers }
          includeHttpResponseReturnType: false,
        },
      },
    },
  },
});
