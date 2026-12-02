const { Injectable, Inject, BadRequestException, NotFoundException } = require('@nestjs/common');
const mysql = require('mysql2/promise');
const { DatabaseService } = require('../database/database.service');
const { CryptoService } = require('../common/crypto.service');

class UsuariosMySQLService {

    constructor(db, crypto) {
        this.db = db;
        this.crypto = crypto;
    }

    async listar() {

        const [rows] = await this.db.query(`
            SELECT
                u.id,
                u.id_ambiente,
                a.nome AS ambiente,
                a.ip,
                a.porta,
                u.usuario,
                u.host,
                u.tipo_acesso,
                u.id_responsavel,
                u.criado_em,
                u.atualizado_em
            FROM usuario_mysql u
            INNER JOIN ambiente a
                ON a.id = u.id_ambiente
            ORDER BY u.id DESC
        `);

        return rows;
    }

    async obter(id) {

        const [rows] = await this.db.query(`
            SELECT
                u.id,
                u.id_ambiente,
                a.nome AS ambiente,
                a.ip,
                a.porta,
                u.usuario,
                u.host,
                u.tipo_acesso,
                u.id_responsavel,
                u.criado_em,
                u.atualizado_em
            FROM usuario_mysql u
            INNER JOIN ambiente a
                ON a.id = u.id_ambiente
            WHERE u.id = ?
        `, [id]);

        if (!rows[0]) {
            throw new NotFoundException(
                'Usuário MySQL não encontrado.'
            );
        }

        return rows[0];
    }

    validarIdentificador(valor, nomeCampo) {

        if (!valor || !/^[a-zA-Z0-9_$.-]+$/.test(valor)) {
            throw new BadRequestException(
                `${nomeCampo} possui um valor inválido.`
            );
        }

        return valor;
    }

    escaparIdentificador(valor) {

        return `\`${String(valor).replace(/`/g, '``')}\``;
    }

    escaparUsuarioMySQL(usuario, host) {

        const u = String(usuario).replace(/'/g, "''");
        const h = String(host).replace(/'/g, "''");

        return `'${u}'@'${h}'`;
    }

    async obterCredencialAmbiente(idAmbiente) {

        const [rows] = await this.db.query(`
            SELECT
                ca.id,
                ca.id_ambiente,
                ca.usuario,
                ca.senha_criptografado
            FROM credencial_ambiente ca
            WHERE ca.id_ambiente = ?
              AND ca.ativo = 1
            ORDER BY ca.id DESC
            LIMIT 1
        `, [idAmbiente]);

        if (!rows[0]) {
            throw new BadRequestException(
                'Nenhuma credencial ativa encontrada para este ambiente.'
            );
        }

        return rows[0];
    }

    async conectarAmbiente(idAmbiente) {

        const ambiente = await this.db.query(`
            SELECT
                id,
                nome,
                ip,
                porta
            FROM ambiente
            WHERE id = ?
              AND status = 'ATIVO'
        `, [idAmbiente]);

        if (!ambiente[0][0]) {
            throw new NotFoundException(
                'Ambiente não encontrado ou está inativo.'
            );
        }

        const dadosAmbiente = ambiente[0][0];

        const credencial =
            await this.obterCredencialAmbiente(idAmbiente);

        const senha =
            this.crypto.decrypt(
                credencial.senha_criptografado
            );

        const connection =
            await mysql.createConnection({
                host: dadosAmbiente.ip,
                port: Number(dadosAmbiente.porta),
                user: credencial.usuario,
                password: senha,
                connectTimeout: 5000
            });

        return {
            connection,
            ambiente: dadosAmbiente,
            credencial
        };
    }

    async criar(data, idUsuarioSistema) {

        if (!data.id_ambiente) {
            throw new BadRequestException(
                'O ambiente é obrigatório.'
            );
        }

        if (!data.usuario) {
            throw new BadRequestException(
                'O usuário MySQL é obrigatório.'
            );
        }

        if (!data.senha) {
            throw new BadRequestException(
                'A senha é obrigatória.'
            );
        }

        const usuario = this.validarIdentificador(
            data.usuario,
            'Usuário'
        );

        const host = data.host || '%';

        if (
            !/^[a-zA-Z0-9_%.-]+$/.test(host)
        ) {
            throw new BadRequestException(
                'Host inválido.'
            );
        }

        const idAmbiente = Number(data.id_ambiente);

        let connection;
        let ambiente;
        let credencial;

        try {

            ({
                connection,
                ambiente,
                credencial
            } = await this.conectarAmbiente(idAmbiente));

            const conta =
                this.escaparUsuarioMySQL(
                    usuario,
                    host
                );

            const [existente] =
                await connection.query(`
                    SELECT User, Host
                    FROM mysql.user
                    WHERE User = ?
                      AND Host = ?
                `, [usuario, host]);

            if (existente.length > 0) {

                throw new BadRequestException(
                    `O usuário '${usuario}'@'${host}' já existe no ambiente.`
                );
            }

            const comandoSql =
                `CREATE USER ${conta} IDENTIFIED BY ?`;

            await connection.query(
                comandoSql,
                [data.senha]
            );

            const [registro] =
                await this.db.query(`
                    INSERT INTO usuario_mysql (
                        id_ambiente,
                        usuario,
                        host,
                        tipo_acesso,
                        id_responsavel
                    )
                    VALUES (?, ?, ?, ?, ?)
                `, [
                    idAmbiente,
                    usuario,
                    host,
                    data.tipo_acesso || null,
                    data.id_responsavel || null
                ]);

            await this.db.query(`
                INSERT INTO historico_execucao (
                    id_usuario_sistema,
                    id_ambiente,
                    id_credencial_ambiente,
                    operacao,
                    entidade,
                    id_entidade,
                    comando_sql,
                    resultado,
                    mensagem
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                idUsuarioSistema,
                idAmbiente,
                credencial.id,
                'CRIAR',
                'USUARIO_MYSQL',
                registro.insertId,
                comandoSql,
                'SUCESSO',
                `Usuário '${usuario}'@'${host}' criado com sucesso.`
            ]);

            return {
                sucesso: true,
                id: registro.insertId,
                mensagem:
                    `Usuário '${usuario}'@'${host}' criado com sucesso.`
            };

        } catch (error) {

            if (ambiente && credencial) {

                await this.db.query(`
                    INSERT INTO historico_execucao (
                        id_usuario_sistema,
                        id_ambiente,
                        id_credencial_ambiente,
                        operacao,
                        entidade,
                        comando_sql,
                        resultado,
                        mensagem
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `, [
                    idUsuarioSistema,
                    idAmbiente,
                    credencial.id,
                    'CRIAR',
                    'USUARIO_MYSQL',
                    'CREATE USER',
                    'ERRO',
                    error.message
                ]);
            }

            throw error;

        } finally {

            if (connection) {
                await connection.end();
            }
        }
    }

    async alterarSenha(id, novaSenha, idUsuarioSistema) {
        if (!novaSenha) {
            throw new BadRequestException('A nova senha é obrigatória.');
        }

        const usuarioMySQL = await this.obter(id);

        let connection; ''
        let credencial;

        try {
            const conexao = await this.conectarAmbiente(
                usuarioMySQL.id_ambiente
            );

            connection = conexao.connection;
            credencial = conexao.credencial;

            const conta = this.escaparUsuarioMySQL(
                usuarioMySQL.usuario,
                usuarioMySQL.host
            );

            const comandoSql =
                `ALTER USER ${conta} IDENTIFIED BY ? `;

            await connection.query(
                comandoSql,
                [novaSenha]
            );

            await this.db.query(`
            INSERT INTO historico_execucao(
        id_usuario_sistema,
        id_ambiente,
        id_credencial_ambiente,
        operacao,
        entidade,
        id_entidade,
        comando_sql,
        resultado,
        mensagem
    )
VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
                idUsuarioSistema,
                usuarioMySQL.id_ambiente,
                credencial.id,
                'ALTERAR_SENHA',
                'USUARIO_MYSQL',
                id,
                comandoSql,
                'SUCESSO',
                `Senha do usuário '${usuarioMySQL.usuario}'@'${usuarioMySQL.host}' alterada com sucesso.`
            ]);

            return {
                sucesso: true,
                mensagem:
                    `Senha do usuário '${usuarioMySQL.usuario}'@'${usuarioMySQL.host}' alterada com sucesso.`
            };

        } catch (error) {

            if (credencial) {
                await this.db.query(`
                INSERT INTO historico_execucao(
    id_usuario_sistema,
    id_ambiente,
    id_credencial_ambiente,
    operacao,
    entidade,
    id_entidade,
    comando_sql,
    resultado,
    mensagem
)
VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
                    idUsuarioSistema,
                    usuarioMySQL.id_ambiente,
                    credencial.id,
                    'ALTERAR_SENHA',
                    'USUARIO_MYSQL',
                    id,
                    'ALTER USER',
                    'ERRO',
                    error.message
                ]);
            }

            throw error;

        } finally {
            if (connection) {
                await connection.end();
            }
        }
    }

    async alterarNome(id, novoUsuario, idUsuarioSistema) {
        if (!novoUsuario) {
            throw new BadRequestException(
                'O novo nome do usuário é obrigatório.'
            );
        }

        const novoNome = this.validarIdentificador(
            novoUsuario,
            'Novo usuário'
        );

        const usuarioMySQL = await this.obter(id);

        let connection;
        let credencial;

        try {
            const conexao = await this.conectarAmbiente(
                usuarioMySQL.id_ambiente
            );

            connection = conexao.connection;
            credencial = conexao.credencial;

            const usuarioAntigo = this.escaparUsuarioMySQL(
                usuarioMySQL.usuario,
                usuarioMySQL.host
            );

            const novoUsuarioMySQL = this.escaparUsuarioMySQL(
                novoNome,
                usuarioMySQL.host
            );

            // Verifica se o novo nome já existe no ambiente
            const [existente] = await connection.query(`
            SELECT User, Host
            FROM mysql.user
            WHERE User = ?
    AND Host = ?
        `, [
                novoNome,
                usuarioMySQL.host
            ]);

            if (existente.length > 0) {
                throw new BadRequestException(
                    `O usuário '${novoNome}'@'${usuarioMySQL.host}' já existe no ambiente.`
                );
            }

            const comandoSql =
                `RENAME USER ${usuarioAntigo} TO ${novoUsuarioMySQL} `;

            await connection.query(comandoSql);

            // Atualiza o cadastro local
            await this.db.query(`
            UPDATE usuario_mysql
            SET usuario = ?
    WHERE id = ?
        `, [
                novoNome,
                id
            ]);

            // Registra a operação no histórico
            await this.db.query(`
            INSERT INTO historico_execucao(
            id_usuario_sistema,
            id_ambiente,
            id_credencial_ambiente,
            operacao,
            entidade,
            id_entidade,
            comando_sql,
            resultado,
            mensagem
        )
VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
                idUsuarioSistema,
                usuarioMySQL.id_ambiente,
                credencial.id,
                'ALTERAR_NOME',
                'USUARIO_MYSQL',
                id,
                comandoSql,
                'SUCESSO',
                `Nome do usuário MySQL alterado de '${usuarioMySQL.usuario}'@'${usuarioMySQL.host}' para '${novoNome}'@'${usuarioMySQL.host}' com sucesso.`
            ]);

            return {
                sucesso: true,
                mensagem:
                    `Usuário MySQL alterado de '${usuarioMySQL.usuario}'@'${usuarioMySQL.host}' para '${novoNome}'@'${usuarioMySQL.host}' com sucesso.`
            };

        } catch (error) {

            if (credencial) {
                await this.db.query(`
                INSERT INTO historico_execucao(
    id_usuario_sistema,
    id_ambiente,
    id_credencial_ambiente,
    operacao,
    entidade,
    id_entidade,
    comando_sql,
    resultado,
    mensagem
)
VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
                    idUsuarioSistema,
                    usuarioMySQL.id_ambiente,
                    credencial.id,
                    'ALTERAR_NOME',
                    'USUARIO_MYSQL',
                    id,
                    'RENAME USER',
                    'ERRO',
                    error.message
                ]);
            }

            throw error;

        } finally {

            if (connection) {
                await connection.end();
            }
        }
    }
}

Injectable()(UsuariosMySQLService);

Inject(DatabaseService)(
    UsuariosMySQLService,
    undefined,
    0
);

Inject(CryptoService)(
    UsuariosMySQLService,
    undefined,
    1
);

module.exports = {
    UsuariosMySQLService
};