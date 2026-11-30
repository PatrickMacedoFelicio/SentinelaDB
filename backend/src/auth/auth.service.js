const { Injectable, Inject, UnauthorizedException }=require('@nestjs/common');
const { JwtService }=require('@nestjs/jwt');
const bcrypt=require('bcryptjs');
const { DatabaseService }=require('../database/database.service');

class AuthService {
 constructor(db,jwt){this.db=db;this.jwt=jwt;}
 async login(login,senha){
  const [rows]=await this.db.query(`
   SELECT us.id,us.login,us.senha_hash,u.nome,u.email,u.ativo,
          GROUP_CONCAT(ps.nome) AS privilegios
   FROM usuario_sistema us
   JOIN usuario u ON u.id=us.id
   LEFT JOIN usuario_privilegio up ON up.id_usuario=us.id
   LEFT JOIN privilegio_sistema ps ON ps.id=up.id_privilegio
   WHERE us.login=? GROUP BY us.id`,[login]);
  const user=rows[0];
  if(!user || !user.ativo || !(await bcrypt.compare(senha,user.senha_hash)))
    throw new UnauthorizedException('Login ou senha inválidos.');
  await this.db.query('UPDATE usuario_sistema SET ultimo_login_em=NOW() WHERE id=?',[user.id]);
  const roles=(user.privilegios||'').split(',').filter(Boolean);
  const token=this.jwt.sign({sub:user.id,login:user.login,nome:user.nome,email:user.email,roles});
  return {access_token:token,user:{id:user.id,login:user.login,nome:user.nome,email:user.email,roles}};
 }
}
Injectable()(AuthService);
Inject(DatabaseService)(AuthService,undefined,0);
Inject(JwtService)(AuthService,undefined,1);
module.exports={AuthService};
