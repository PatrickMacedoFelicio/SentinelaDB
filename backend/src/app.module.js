const { Module } = require('@nestjs/common');
const { ConfigModule } = require('@nestjs/config');
const { DatabaseModule } = require('./database/database.module');
const { CommonModule } = require('./common/common.module');
const { AuthModule } = require('./auth/auth.module');
const { AmbientesModule } = require('./ambientes/ambientes.module');
const { HistoricoModule } = require('./historico/historico.module');
const {UsuariosMySQLModule} = require('./usuarios-mysql/usuarios-mysql.module');

class AppModule {}
Module({
 imports:[
  ConfigModule.forRoot({isGlobal:true}),
  DatabaseModule, CommonModule, AuthModule, AmbientesModule, HistoricoModule, UsuariosMySQLModule
 ]
})(AppModule);
module.exports={AppModule};
