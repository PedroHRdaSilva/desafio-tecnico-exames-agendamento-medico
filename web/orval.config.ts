import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: "http://localhost:3333/docs-json",
    output: {
      mode: "tags-split",
      target: "src/api/generated",
      schemas: "src/api/generated/model",
      client: "react-query",
      httpClient: "fetch",
      clean: true,
      override: {
        mutator: {
          path: "src/lib/orval-fetch.ts",
          name: "orvalFetch",
        },
        fetch: {
          includeHttpResponseReturnType: false,
        },
      },
    },
  },
});
