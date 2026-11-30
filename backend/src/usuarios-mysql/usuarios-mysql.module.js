const { Module } = require('@nestjs/common');

const { DatabaseModule } = require('../database/database.module');
const { AuthModule } = require('../auth/auth.module');

const {
  UsuariosMysqlController
} = require('./usuarios-mysql.controller');

const {
  UsuariosMysqlService
} = require('./usuarios-mysql.service');

class UsuariosMysqlModule {}

Module({
  imports: [
    DatabaseModule,
    AuthModule
  ],
  controllers: [
    UsuariosMysqlController
  ],
  providers: [
    UsuariosMysqlService
  ]
})(UsuariosMysqlModule);

module.exports = { UsuariosMysqlModule };