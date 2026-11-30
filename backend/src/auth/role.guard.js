const { Injectable, Inject, ForbiddenException }=require('@nestjs/common');
const { Reflector }=require('@nestjs/core');
const { ROLES_KEY }=require('./roles.decorator');
class RoleGuard {
 constructor(reflector){this.reflector=reflector;}
 canActivate(context){
  const roles=this.reflector.getAllAndOverride(ROLES_KEY,[context.getHandler(),context.getClass()])||[];
  if(!roles.length)return true;
  const req=context.switchToHttp().getRequest();
  const userRoles=req.user?.roles||[];
  if(roles.includes('ADMIN')||roles.some(r=>userRoles.includes(r)))return true;
  throw new ForbiddenException('Usuário sem permissão para esta operação');
 }
}
Injectable()(RoleGuard); Inject(Reflector)(RoleGuard,undefined,0);
module.exports={RoleGuard};
