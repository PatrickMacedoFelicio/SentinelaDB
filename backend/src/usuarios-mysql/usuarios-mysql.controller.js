const {Controller,Get,Post,Patch,Delete,Param,Body,UseGuards,Inject}=require('@nestjs/common');
const {UsuariosMysqlService}=require('./usuarios-mysql.service');
const {JwtAuthGuard}=require('../auth/auth.guard');
class UsuariosMysqlController{
 constructor(s){this.s=s;}
 listar(){return this.s.listar();}
 criar(b){return this.s.criar(b);}
 atualizar(id,b){return this.s.atualizar(Number(id),b);}
 excluir(id){return this.s.excluir(Number(id));}
}
Controller('usuarios-mysql')(UsuariosMysqlController);
Inject(UsuariosMysqlService)(UsuariosMysqlController,undefined,0);
UseGuards(JwtAuthGuard)(UsuariosMysqlController);
for(const [k,dec] of [['listar',Get('')],['criar',Post('')],['atualizar',Patch(':id')],['excluir',Delete(':id')]]){
 const d=Object.getOwnPropertyDescriptor(UsuariosMysqlController.prototype,k);dec(UsuariosMysqlController.prototype,k,d);
}
module.exports={UsuariosMysqlController};
