# Desafio Técnico — Exames e Agendamento Médico

Sistema para agendar exames médicos. O paciente cria uma conta, escolhe um exame, um médico e um horário livre.

| Parte | Tecnologia                              | Pasta                |
| ----- | --------------------------------------- | -------------------- |
| API   | NestJS + Mongoose                       | `api/`               |
| Front | Next.js                                 | `web/`               |
| Banco | MongoDB (Docker)                        | `docker-compose.yml` |
| Dados | Catálogo de exames e agenda dos médicos | `dados/`             |

## Pré-requisitos

- [Node.js](https://nodejs.org) 24 ou superior
- [Docker](https://www.docker.com) com Docker Compose

## Como rodar

### 1. Subir o banco

Na raiz do projeto:

```bash
docker compose up -d
```

Isso sobe o MongoDB em `localhost:27017`. Os dados ficam salvos no volume `mongo-data`, então não somem quando o container para.

> Se você já tem um MongoDB instalado rodando na porta 27017, pare-o antes, ou o Docker não vai conseguir usar a porta.

### 2. Rodar a API

```bash
cd api
cp .env.example .env
npm install
npm run start:dev
```

A API fica em `http://localhost:3333`, e a documentação (Swagger) em `http://localhost:3333/docs`.

O `.env.example` já funciona para rodar localmente. Só troque o `JWTSECRET` por um valor seu.

### 3. Rodar o front

Em outro terminal:

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

Acesse `http://localhost:3000`.

O front espera a API em `http://localhost:3333` (variável `NEXT_PUBLIC_API_URL` do `web/.env`). A API libera o front no CORS pela variável `CORS_ORIGIN` do `api/.env`.

## Exemplos de requisições

Os exemplos `curl` de todas as rotas do fluxo principal estão em [`docs/exemplos-curl.md`](docs/exemplos-curl.md). Também dá para testar tudo pelo Swagger em `http://localhost:3333/docs`.

## Como rodar os testes

```bash
cd api
npm test          # roda os testes
npm run test:cov  # testes com relatório de cobertura
```

Os testes são unitários (Vitest) e não precisam do MongoDB. Cobrem as regras do enunciado:

- Geração de horários: turno, duração, sobreposição e horários passados
- Expediente: só gera horários nos dias e turnos do médico
- Agendamento: término e blocos calculados; horário ocupado ou duplicado → `409`
- Blocos de 10 minutos usados contra agendamento simultâneo
- Busca de exames e validação do `exames.csv`
- Login: senha certa gera o token; senha errada ou e-mail inexistente → `401`

## Carga de dados

Não é preciso rodar nenhum comando. **Toda vez que a API sobe**, ela grava no banco:

- **Exames:** lidos de `dados/exames.csv`. O arquivo é validado (cabeçalho, colunas, id repetido, nome vazio, duração inválida). Se tiver erro, a API não sobe e mostra a linha com problema.
- **Médicos:** lidos de `api/src/doctors/seed/doctors.data.ts` (a mesma agenda descrita em `dados/medicos.md`).

A carga usa _upsert_: rodar várias vezes não duplica nada, só atualiza. Para mudar um exame ou um médico, edite o arquivo e reinicie a API.

## E-mail (redefinição de senha)

Se as variáveis `SMTP_*` do `.env` ficarem vazias, a API usa uma conta de teste do [Ethereal](https://ethereal.email). Ao pedir a redefinição de senha, o terminal da API mostra um link para ver o e-mail enviado.

## Decisões de arquitetura

### Organização do repositório

Monorepo com duas pastas: `api/` (back-end) e `web/` (front-end). Cada uma tem o seu `package.json` e roda sozinha. Ficar no mesmo repositório deixa o histórico do Git contar a evolução das duas pontas juntas.

### Back-end: NestJS + MongoDB

- **NestJS**, a stack preferida do desafio. Cada assunto é um módulo: `exams`, `doctors`, `availability`, `appointments`, `users`, `auth` e `email`.
- **MongoDB com Mongoose.** Os médicos têm uma lista de turnos dentro do próprio documento, o que encaixa bem num banco de documentos. Ele roda no Docker para não precisar instalar nada além do Docker.
- **Validação na entrada** com `class-validator` nos DTOs. Dados inválidos voltam `400` com a mensagem do campo, e o `ValidationPipe` descarta campos que não estão no DTO.
- **A conta dos horários fica numa função pura** (`api/src/availability/generate-slots.ts`). Ela recebe os turnos, os horários ocupados e o "agora" como instantes (`Date`), além da duração do exame, e devolve os inícios livres. A conversão do fuso de Brasília é feita antes, em `common/clinic-time.ts`. Não depende do banco, o que facilita testar.
- **O agendamento reaproveita a disponibilidade.** Ao criar um agendamento, a API calcula de novo os horários livres e só aceita se o `startAt` enviado for um deles. Assim, as regras de turno, passado e sobreposição ficam num lugar só.

### Concorrência: sem agendamento duplicado

Dois pedidos ao mesmo tempo para horários que se cruzam podem ler a agenda livre e tentar gravar os dois. Quem impede isso é o **banco**, com um índice único:

1. Cada agendamento guarda os **blocos de 10 minutos** que ocupa (campo `blocks`). Ex.: 08:00–08:40 → `[08:00, 08:10, 08:20, 08:30]`.
2. O índice único `{ doctorId, blocks }` proíbe que dois agendamentos do mesmo médico tenham um bloco em comum.
3. Se dois pedidos que se cruzam chegam juntos, o MongoDB grava o primeiro e recusa o segundo (erro `11000`), que vira `409` "Horário indisponível para agendamento".

Pedidos que **não** se cruzam passam ao mesmo tempo, mesmo sendo do mesmo médico: 08:00 e 09:00 gravam os dois.

Por que blocos, e não um índice único no `startAt`: exames de durações diferentes se sobrepõem sem começar no mesmo minuto. Um de 40 min às 08:00 colide com um de 20 min às 08:20, e os dois dividem os blocos 08:20 e 08:30.

Por que 10 minutos: é o maior bloco que divide todas as durações do catálogo (20, 30 e 40). Um exame de 25 min exigiria blocos de 5.

> Se o banco tiver agendamentos de uma versão anterior (sem o campo `blocks`), rode `docker compose down -v` para começar limpo.

### Front-end: Next.js + React + TypeScript

- **Next.js (App Router)**, por já trazer rotas, layouts e o `proxy` que protege as páginas logadas sem configuração extra.
- **react-hook-form + zod** nos formulários, com mensagens de erro em cada campo.
- **Orval + React Query** para falar com a API. O Orval lê o Swagger e gera os tipos e os hooks (`useListExams`, `useCreateAppointment`...) em `src/api/generated`. O React Query cuida de cache, loading e erro. Para gerar de novo após mudar a API: `npm run api:generate` (com a API rodando).
- **Tailwind + componentes em `src/components/ui`** (no estilo shadcn/ui) para a interface, e **sonner** para os avisos de sucesso e erro.

### Autenticação

O desafio não pede login, mas foi incluído cadastro, login e recuperação de senha. A API devolve um JWT num cookie `httpOnly` (vale 6 horas). As rotas da API também aceitam o token no header `Authorization: Bearer`.

Todas as rotas exigem login (`@UseGuards(JwtAuthGuard)`), menos as que não fazem sentido com ele: cadastro (`POST /users`), login, logout, "esqueci minha senha" e redefinição de senha. O logout fica aberto para conseguir limpar o cookie mesmo com o token vencido.

## Premissas

- **Fuso:** todos os horários são de Brasília (`America/Sao_Paulo`). Turnos, "agora" e datas são calculados nesse fuso, mesmo se a API rodar em outro.
- **Formato de data:** a consulta de disponibilidade recebe a data como `YYYY-MM-DD`. O agendamento recebe o `startAt` em ISO 8601 **com fuso** (ex.: `2026-12-02T08:40:00-03:00`). Sem o fuso a API recusa, para não haver dúvida sobre qual horário é.
- **Término:** não é enviado. A API calcula `endAt = startAt + duração do exame` e guarda os dois.
- **Passado:** data que já passou devolve a lista de horários vazia, e não um erro. Hoje, só aparecem horários que ainda não começaram.
- **Médicos:** todos atendem qualquer exame. As agendas de `dados/medicos.md` foram passadas para `api/src/doctors/seed/doctors.data.ts`, com os mesmos ids (1 a 5).
- **Paciente:** agendar exige login, mas o nome do paciente é um campo próprio (vem preenchido com o nome do usuário). Assim dá para agendar para outra pessoa, como um filho.
- **Busca de exames:** ignora acentos, maiúsculas e hífen, e as palavras podem vir em qualquer ordem. "ressonancia cranio" encontra "Ressonância Magnética de Crânio".

## O que ficou de fora (próximos passos)

- Listar e cancelar os agendamentos do usuário logado.
- Escolher médico a partir do exame (hoje todos fazem todos).
- Bloqueios na agenda do médico, como férias e feriados.

## Comandos úteis

| Comando                  | Onde   | O que faz                                            |
| ------------------------ | ------ | ---------------------------------------------------- |
| `docker compose up -d`   | raiz   | Sobe o MongoDB                                       |
| `docker compose down`    | raiz   | Para o MongoDB (os dados continuam)                  |
| `docker compose down -v` | raiz   | Para o MongoDB e **apaga** os dados                  |
| `npm run start:dev`      | `api/` | API em modo desenvolvimento                          |
| `npm test`               | `api/` | Testes da API                                        |
| `npm run dev`            | `web/` | Front em modo desenvolvimento                        |
| `npm run api:generate`   | `web/` | Gera tipos e hooks a partir do Swagger (API rodando) |
