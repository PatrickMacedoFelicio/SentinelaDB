# Sentinela DB 1.0 — MVP v8

Refatoração do MVP com o modelo relacional alinhado ao projeto atualizado:
- `usuario` representa a pessoa/identidade;
- `usuario_sistema` representa a conta do Sentinela;
- `usuario_mysql` representa a conta MySQL;
- `setor` e `funcao` são entidades próprias;
- `usuario_privilegio` resolve a relação N:N;
- `ambiente_versao` separa histórico de versão do cadastro principal;
- `concessao_periodo` preserva períodos de acesso;
- `historico_execucao` registra executor do sistema e ambiente/credencial envolvidos.

## Inicialização
### Banco
Execute `database/schema.sql`.

### Backend
`cd backend`
`npm install`
`npm run seed:dev`
`npm run start:dev`

### Frontend
`cd frontend`
`npm install`
`npm run dev`

Login de desenvolvimento:
`admin / Admin@123`
