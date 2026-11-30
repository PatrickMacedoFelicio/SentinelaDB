const{Controller,Get,UseGuards,Inject}=require('@nestjs/common');const{HistoricoService}=require('./historico.service');const{JwtAuthGuard}=require('../auth/auth.guard');
class HistoricoController{constructor(s){this.s=s;}listar(){return this.s.listar();}}
Controller('historico')(HistoricoController);Inject(HistoricoService)(HistoricoController,undefined,0);UseGuards(JwtAuthGuard)(HistoricoController);
const d=Object.getOwnPropertyDescriptor(HistoricoController.prototype,'listar');Get('')(HistoricoController.prototype,'listar',d);
module.exports={HistoricoController};
