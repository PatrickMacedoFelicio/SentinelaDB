const {Injectable,Inject}=require('@nestjs/common');const{DatabaseService}=require('../database/database.service');
class HistoricoService{
 constructor(db){this.db=db;}
 async listar(){const[r]=await this.db.query(`SELECT h.*,us.login,a.nome ambiente_nome FROM historico_execucao h JOIN usuario_sistema us ON us.id=h.id_usuario_sistema LEFT JOIN ambiente a ON a.id=h.id_ambiente ORDER BY h.executado_em DESC`);return r;}
 async registrar(d){const[r]=await this.db.query(`INSERT INTO historico_execucao(id_usuario_sistema,id_ambiente,id_credencial_ambiente,operacao,entidade,id_entidade,comando_sql,resultado,mensagem) VALUES (?,?,?,?,?,?,?,?,?)`,[d.id_usuario_sistema,d.id_ambiente||null,d.id_credencial_ambiente||null,d.operacao,d.entidade||null,d.id_entidade||null,d.comando_sql||null,d.resultado||'SUCESSO',d.mensagem||null]);return r.insertId;}
}
Injectable()(HistoricoService);Inject(DatabaseService)(HistoricoService,undefined,0);module.exports={HistoricoService};
