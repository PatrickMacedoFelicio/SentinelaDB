const { Injectable, UnauthorizedException, Inject }=require('@nestjs/common');
const { JwtService }=require('@nestjs/jwt');
class JwtAuthGuard {
 constructor(jwt){this.jwt=jwt;}
 async canActivate(context){
  const req=context.switchToHttp().getRequest();
  const h=req.headers.authorization||'';
  if(!h.startsWith('Bearer ')) throw new UnauthorizedException('Token não informado');
  try{req.user=this.jwt.verify(h.slice(7));return true;}
  catch(e){throw new UnauthorizedException('Token inválido ou expirado');}
 }
}
Injectable()(JwtAuthGuard); Inject(JwtService)(JwtAuthGuard,undefined,0);
module.exports={JwtAuthGuard};
