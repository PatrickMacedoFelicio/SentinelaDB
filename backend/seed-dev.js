require('dotenv').config({path:__dirname+'/.env'});
const mysql=require('mysql2/promise');
const bcrypt=require('bcryptjs');
(async()=>{
 const c=await mysql.createConnection({
  host:process.env.DB_HOST,port:Number(process.env.DB_PORT||3306),
  user:process.env.DB_USER,password:process.env.DB_PASSWORD
 });
 await c.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
 await c.query(`USE \`${process.env.DB_NAME}\``);
 const [setor]=await c.query(`SELECT id FROM setor WHERE nome='Tecnologia' LIMIT 1`);
 const setorId=setor[0]?.id;
 const [funcao]=await c.query(`SELECT id FROM funcao WHERE nome='Administrador' LIMIT 1`);
 const funcaoId=funcao[0]?.id;
 const [u]=await c.query(`SELECT id FROM usuario WHERE email='admin@sentinela.local' LIMIT 1`);
 let id=u[0]?.id;
 if(!id){
   const [r]=await c.query(`INSERT INTO usuario(nome,email,id_setor,id_funcao) VALUES (?,?,?,?)`,['Administrador','admin@sentinela.local',setorId,funcaoId]);
   id=r.insertId;
 }
 const hash=await bcrypt.hash('Admin@123',10);
 await c.query(`INSERT INTO usuario_sistema(id,login,senha_hash) VALUES (?,?,?) ON DUPLICATE KEY UPDATE login=VALUES(login),senha_hash=VALUES(senha_hash)`,[id,'admin',hash]);
 const [priv]=await c.query(`SELECT id FROM privilegio_sistema WHERE nome='ADMIN' LIMIT 1`);
 if(priv[0]) await c.query(`INSERT IGNORE INTO usuario_privilegio(id_usuario,id_privilegio) VALUES (?,?)`,[id,priv[0].id]);
 console.log('Usuário de desenvolvimento criado/atualizado.');
 console.log('Login: admin');
 console.log('Senha: Admin@123');
 await c.end();
})().catch(e=>{console.error(e);process.exit(1)});
