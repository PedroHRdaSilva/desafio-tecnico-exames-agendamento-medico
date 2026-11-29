# Desafio Técnico — Exames e Agendamento Médico

Sistema para agendar exames médicos. O paciente cria uma conta, escolhe um exame, um médico e um horário livre.

| Parte | Tecnologia | Pasta |
| --- | --- | --- |
| API | NestJS + Mongoose | `api/` |
| Front | Next.js | `web/` |
| Banco | MongoDB (Docker) | `docker-compose.yml` |
| Dados | Catálogo de exames e agenda dos médicos | `dados/` |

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

## Carga de dados

Não é preciso rodar nenhum comando. **Toda vez que a API sobe**, ela grava no banco:

- **Exames:** lidos de `dados/exames.csv`. O arquivo é validado (cabeçalho, colunas, id repetido, nome vazio, duração inválida). Se tiver erro, a API não sobe e mostra a linha com problema.
- **Médicos:** lidos de `api/src/doctors/seed/doctors.data.ts` (a mesma agenda descrita em `dados/medicos.md`).

A carga usa *upsert*: rodar várias vezes não duplica nada, só atualiza. Para mudar um exame ou um médico, edite o arquivo e reinicie a API.

## E-mail (redefinição de senha)

Se as variáveis `SMTP_*` do `.env` ficarem vazias, a API usa uma conta de teste do [Ethereal](https://ethereal.email). Ao pedir a redefinição de senha, o terminal da API mostra um link para ver o e-mail enviado.

## Comandos úteis

| Comando | Onde | O que faz |
| --- | --- | --- |
| `docker compose up -d` | raiz | Sobe o MongoDB |
| `docker compose down` | raiz | Para o MongoDB (os dados continuam) |
| `docker compose down -v` | raiz | Para o MongoDB e **apaga** os dados |
| `npm run start:dev` | `api/` | API em modo desenvolvimento |
| `npm test` | `api/` | Testes da API |
| `npm run dev` | `web/` | Front em modo desenvolvimento |
