# Sentinela DB 1.0 — MVP v8

## Banco da aplicação
1. Execute `database/schema.sql` no MySQL.
2. Configure `backend/.env`.
3. No `backend`, execute `npm install`.
4. Execute `npm run seed:dev`.
5. Execute `npm run start:dev`.

Usuário inicial:
- login: `admin`
- senha: `Admin@123`

O seed cria primeiro a entidade `usuario` e depois a conta `usuario_sistema`, respeitando a FK do modelo. Isso corrige o erro 1452 que ocorria ao tentar inserir diretamente em `usuario_sistema`.

## API
- `POST /api/auth/login`
- `GET /api/ambientes`
- `POST /api/ambientes`
- `PATCH /api/ambientes/:id`
- `DELETE /api/ambientes/:id`
- `POST /api/ambientes/:id/testar`
- `GET /api/usuarios-mysql`
- `POST /api/usuarios-mysql`
- `PATCH /api/usuarios-mysql/:id`
- `DELETE /api/usuarios-mysql/:id`
- `GET /api/historico`

A senha do usuário do sistema é armazenada somente como hash.
