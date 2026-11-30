const { Module } = require('@nestjs/common');

const { DatabaseModule } = require('../database/database.module');
const { AuthModule } = require('../auth/auth.module');

const {
  HistoricoController
} = require('./historico.controller');

const {
  HistoricoService
} = require('./historico.service');

class HistoricoModule {}

Module({
  imports: [
    DatabaseModule,
    AuthModule
  ],
  controllers: [
    HistoricoController
  ],
  providers: [
    HistoricoService
  ],
  exports: [
    HistoricoService
  ]
})(HistoricoModule);

module.exports = { HistoricoModule };