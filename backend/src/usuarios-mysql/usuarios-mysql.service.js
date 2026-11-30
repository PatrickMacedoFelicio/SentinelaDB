const {Injectable,Inject,NotFoundException}=require('@nestjs/common');
const {DatabaseService}=require('../database/database.service');
class UsuariosMysqlService{
 constructor(db){this.db=db;}
 async listar(idAmbiente){const p=[];let sql=`SELECT um.*,a.nome ambiente_nome,u.nome responsavel_nome FROM usuario_mysql um JOIN ambiente a ON a.id=um.id_ambiente LEFT JOIN usuario u ON u.id=um.id_responsavel`;if(idAmbiente){sql+=' WHERE um.id_ambiente=?';p.push(idAmbiente);}sql+=' ORDER BY um.id DESC';const[r]=await this.db.query(sql,p);return r;}
 async criar(d){const[r]=await this.db.query(`INSERT INTO usuario_mysql(id_ambiente,usuario,host,tipo_acesso,id_responsavel) VALUES (?,?,?,?,?)`,[d.id_ambiente,d.usuario,d.host||'%',d.tipo_acesso||'Pessoal',d.id_responsavel||null]);return {id:r.insertId,...d};}
 async atualizar(id,d){const[r]=await this.db.query(`UPDATE usuario_mysql SET usuario=COALESCE(?,usuario),host=COALESCE(?,host),tipo_acesso=COALESCE(?,tipo_acesso),id_responsavel=COALESCE(?,id_responsavel) WHERE id=?`,[d.usuario,d.host,d.tipo_acesso,d.id_responsavel,id]);if(!r.affectedRows)throw new NotFoundException('Usuário MySQL não encontrado');const[x]=await this.db.query(`SELECT * FROM usuario_mysql WHERE id=?`,[id]);return x[0];}
 async excluir(id){const[r]=await this.db.query(`DELETE FROM usuario_mysql WHERE id=?`,[id]);if(!r.affectedRows)throw new NotFoundException('Usuário MySQL não encontrado');return {message:'Usuário MySQL excluído'};}
}
Injectable()(UsuariosMysqlService);Inject(DatabaseService)(UsuariosMysqlService,undefined,0);
module.exports={UsuariosMysqlService};
