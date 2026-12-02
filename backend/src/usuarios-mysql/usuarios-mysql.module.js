const { Module } = require('@nestjs/common');
const { UsuariosMySQLController } = require('./usuarios-mysql.controller');
const { UsuariosMySQLService } = require('./usuarios-mysql.service');
const { DatabaseModule } = require('../database/database.module');
const { CommonModule } = require('../common/common.module');
const { AuthModule } = require('../auth/auth.module');

class UsuariosMySQLModule {}

Module({
    imports: [DatabaseModule,CommonModule,AuthModule],
    controllers: [UsuariosMySQLController],
    providers: [UsuariosMySQLService]
})(UsuariosMySQLModule);

module.exports = {
    UsuariosMySQLModule
};