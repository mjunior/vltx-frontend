# FE Admin Auth Integration

Este arquivo descreve o contrato atual de autenticação do painel admin.

## Regras Globais

- Base privada admin: usar header `Authorization: Bearer <admin_access_token>`.
- O auth admin e o auth de usuário comum são separados.
- Token de `User` nao funciona em `/admin/*`.
- Token de `Admin` nao deve ser reutilizado nas rotas normais do app.
- Erros públicos do fluxo admin:
  - `401` `{"error":"token invalido"}`
  - `401` `{"error":"credenciais invalidas"}`
  - `422` `{"error":"payload invalido"}`

## Modelo de Sessão

- `access_token`: validade de `15 minutos`
- `refresh_token`: validade de `7 dias`
- `token_type`: sempre `"Bearer"`
- Refresh é rotativo:
  - ao chamar `/admin/auth/refresh`, o frontend deve substituir o par antigo inteiro
  - nao reutilizar refresh token antigo depois de rotacionar

## 1. Login Admin

### `POST /admin/auth/login`

Caso de uso: autenticar operador interno.

Payload:

```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

Resposta de sucesso:

```json
{
  "data": {
    "id": 1,
    "email": "admin@example.com",
    "access_token": "<jwt>",
    "refresh_token": "<jwt>",
    "token_type": "Bearer",
    "access_expires_in": 900,
    "refresh_expires_in": 604800
  }
}
```

Regras para frontend:

- Nao existe signup público de admin.
- Admin inativo retorna o mesmo erro de credencial inválida.
- Se faltar `email` ou `password`, o backend retorna `422 payload invalido`.

Erros esperados:

```json
{
  "error": "credenciais invalidas"
}
```

```json
{
  "error": "payload invalido"
}
```

## 2. Refresh Admin

### `POST /admin/auth/refresh`

Caso de uso: renovar sessão admin sem pedir login novamente.

Payload:

```json
{
  "refresh_token": "<jwt>"
}
```

Resposta de sucesso:

```json
{
  "data": {
    "id": 1,
    "email": "admin@example.com",
    "access_token": "<new-jwt>",
    "refresh_token": "<new-jwt>",
    "token_type": "Bearer",
    "access_expires_in": 900,
    "refresh_expires_in": 604800
  }
}
```

Regras para frontend:

- Sempre substituir `access_token` e `refresh_token` ao receber sucesso.
- Se o refresh falhar com `401 token invalido`, derrubar a sessão admin local e voltar para login.
- Refresh token do auth comum (`/auth/*`) nao funciona aqui.

Erro esperado:

```json
{
  "error": "token invalido"
}
```

## 3. Logout Admin

### `POST /admin/auth/logout`

Caso de uso: encerrar a sessão admin.

Headers:

```http
Authorization: Bearer <admin_access_token>
Content-Type: application/json
```

Payload:

```json
{}
```

Resposta de sucesso:

- Status `204 No Content`

Regras para frontend:

- Ao receber `204`, apagar tokens locais imediatamente.
- O backend revoga as sessões refresh admin do operador.
- Se mandar token de usuário comum, recebe `401 token invalido`.

## 4. Fluxo Recomendado no Frontend

1. Fazer login em `/admin/auth/login`.
2. Salvar `access_token`, `refresh_token`, `access_expires_in` e `refresh_expires_in`.
3. Usar `access_token` em todas as rotas `/admin/*`.
4. Ao receber `401 token invalido` numa rota admin:
   - tentar uma vez `POST /admin/auth/refresh`
   - se refresh funcionar, repetir a request original
   - se refresh falhar, limpar sessão e redirecionar para login admin
5. No logout, chamar `/admin/auth/logout` e limpar storage local.

## 5. Diferenças para Auth de Usuário Comum

- Base path diferente: `/admin/auth/*`
- Entidade autenticada diferente: `Admin`
- JWT secrets diferentes dos usados em `/auth/*`
- Sessões refresh separadas das de `User`
- Tokens nao sao intercambiáveis entre os dois domínios

## 6. Endpoint Admin-Only Já Disponível

Este endpoint nao é parte do login, mas já pode ser consumido pelo frontend admin:

### `GET /admin/users/:id/verification-status`

Headers:

```http
Authorization: Bearer <admin_access_token>
```

Resposta:

```json
{
  "data": {
    "id": 123,
    "email": "user@example.com",
    "verification_status": "unverified"
  }
}
```

Valores possíveis de `verification_status`:

- `unverified`
- `verified`

Observação:

- Esse campo nao aparece no contrato atual de login do usuário comum.
