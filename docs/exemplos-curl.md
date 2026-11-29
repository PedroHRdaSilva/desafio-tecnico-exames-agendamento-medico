# Exemplos de requisições (curl)

Exemplos do fluxo principal: entrar, buscar um exame, ver os horários de um médico e agendar.

- A API precisa estar rodando em `http://localhost:3333` (veja o [README](../README.md)).
- **No PowerShell, use `curl.exe`** em vez de `curl`. O `curl` do PowerShell é outro comando, que não aceita essas opções.
- Troque as datas dos exemplos por uma data futura em que o médico atende.

## 1. Criar conta e entrar

Só cadastro, login, logout e recuperação de senha funcionam sem login. Todas as outras rotas pedem o cookie da sessão.

Crie a conta:

```bash
curl -X POST "http://localhost:3333/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Maria Souza","email":"maria@email.com","password":"senha1234"}'
```

Depois entre. O `-c cookies.txt` guarda o cookie da sessão num arquivo:

```bash
curl -X POST "http://localhost:3333/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"maria@email.com","password":"senha1234"}' \
  -c cookies.txt
```

Nos próximos comandos, o `-b cookies.txt` envia esse cookie. Confira quem está logado:

```bash
curl "http://localhost:3333/auth/me" -b cookies.txt
```

## 2. Buscar exames

Todos os exames:

```bash
curl "http://localhost:3333/exams" -b cookies.txt
```

Busca por nome (ignora acentos e maiúsculas):

```bash
curl "http://localhost:3333/exams?search=ressonancia%20cranio" -b cookies.txt
```

Resposta (resumida):

```json
[
  {
    "_id": 20,
    "name": "Ressonância Magnética de Crânio",
    "durationMinutes": 40
  }
]
```

Um exame pelo id:

```bash
curl "http://localhost:3333/exams/20" -b cookies.txt
```

## 3. Médicos e horários livres

Lista de médicos com os turnos (`weekday`: 0 = domingo ... 6 = sábado):

```bash
curl "http://localhost:3333/doctors" -b cookies.txt
```

Horários livres da Dra. Helena (id 1) numa quarta-feira, para a Ressonância de Crânio (40 min):

```bash
curl "http://localhost:3333/doctors/1/availability?date=2026-12-02&examId=20" -b cookies.txt
```

Resposta (resumida):

```json
{
  "doctorId": 1,
  "examId": 20,
  "date": "2026-12-02",
  "durationMinutes": 40,
  "slots": [
    { "time": "08:00", "startAt": "2026-12-02T08:00:00-03:00" },
    { "time": "08:40", "startAt": "2026-12-02T08:40:00-03:00" }
  ]
}
```

A lista vem vazia se o médico não atende no dia, se a data já passou ou se não sobrou horário.

## 4. Agendar

Use um `startAt` que veio na lista de horários livres:

```bash
curl -X POST "http://localhost:3333/appointments" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"patientName":"Maria Souza","examId":20,"doctorId":1,"startAt":"2026-12-02T08:40:00-03:00"}'
```

Resposta (`201`, resumida):

```json
{
  "patientName": "Maria Souza",
  "examId": 20,
  "doctorId": 1,
  "durationMinutes": 40,
  "startAt": "2026-12-02T11:40:00.000Z",
  "endAt": "2026-12-02T12:20:00.000Z"
}
```

O banco guarda as datas em UTC: `11:40Z` é `08:40` em Brasília.

## Erros

| Situação                                     | Status | Exemplo de mensagem                                        |
| -------------------------------------------- | ------ | ---------------------------------------------------------- |
| Horário ocupado, fora do turno ou no passado | `409`  | Horário indisponível para agendamento                      |
| Campo faltando ou em formato errado          | `400`  | Informe o fuso no startAt (ex.: 2026-12-02T08:40:00-03:00) |
| Sem login                                    | `401`  | Token não informado                                        |
| Médico ou exame que não existe               | `404`  | Médico não encontrado                                      |

Para ver o conflito, repita o comando de agendar: na segunda vez o horário já está ocupado e a API responde `409`.

## No PowerShell

As aspas do JSON mudam. Exemplo do agendamento:

```powershell
curl.exe -X POST "http://localhost:3333/appointments" `
  -H "Content-Type: application/json" `
  -b cookies.txt `
  -d '{\"patientName\":\"Maria Souza\",\"examId\":20,\"doctorId\":1,\"startAt\":\"2026-12-02T08:40:00-03:00\"}'
```
