const { Module } = require('@nestjs/common');
const { AmbientesController } = require('./ambientes.controller');
const { AmbientesService } = require('./ambientes.service');
const { DatabaseModule } = require('../database/database.module');
const { CommonModule } = require('../common/common.module');
const { AuthModule } = require('../auth/auth.module');

class AmbientesModule { }

Module({
    imports: [DatabaseModule,CommonModule,AuthModule],
    controllers: [AmbientesController],
    providers: [AmbientesService]
})(AmbientesModule);

module.exports = {
    AmbientesModule
};