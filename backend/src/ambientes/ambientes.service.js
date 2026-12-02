const { Injectable, Inject, NotFoundException } = require('@nestjs/common');
const { DatabaseService } = require('../database/database.service');
const { CryptoService } = require('../common/crypto.service');

class AmbientesService {

    constructor(db, cryptoService) {
        this.db = db;
        this.crypto = cryptoService;
    }

    async listar() {
        const [r] = await this.db.query(`
            SELECT *
            FROM ambiente
            ORDER BY id DESC
        `);

        return r;
    }

    async obter(id) {

        const [r] = await this.db.query(`
            SELECT *
            FROM ambiente
            WHERE id = ?
        `, [id]);

        if (!r[0]) {
            throw new NotFoundException('Ambiente não encontrado');
        }

        return r[0];
    }

    async criar(data) {

        return this.db.transaction(async (conn) => {

            const [ambiente] = await conn.execute(
                `
            INSERT INTO ambiente (
                nome,
                ip,
                tipo_ambiente,
                tipo_login,
                usuario,
                descricao,
                sgbd,
                porta,
                status,
                porta_login,
                versao_atual,
                sistema_operacional
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
                [
                    data.nome,
                    data.ip,
                    data.tipo_ambiente || 'DESENVOLVIMENTO',
                    data.tipo_login || null,
                    data.usuario || null,
                    data.descricao || null,
                    data.sgbd || 'MySQL',
                    data.porta || 3306,
                    data.status || 'ATIVO',
                    data.porta_login || null,
                    data.versao_atual || null,
                    data.sistema_operacional || null
                ]
            );

            const idAmbiente = ambiente.insertId;

            if (data.usuario && data.senha) {

                const senhaCriptografada =
                    this.crypto.encrypt(data.senha);

                await conn.execute(
                    `
                INSERT INTO credencial_ambiente (
                    id_ambiente,
                    usuario,
                    senha_criptografado,
                    ativo
                )
                VALUES (?, ?, ?, 1)
                `,
                    [
                        idAmbiente,
                        data.usuario,
                        senhaCriptografada
                    ]
                );
            }

            const [resultado] = await conn.execute(
                `
            SELECT *
            FROM ambiente
            WHERE id = ?
            `,
                [idAmbiente]
            );

            return resultado[0];
        });
    }
    async atualizar(id, data) {

        await this.obter(id);

        return this.db.transaction(async (conn) => {

            const campos = [
                'nome',
                'ip',
                'tipo_ambiente',
                'tipo_login',
                'usuario',
                'descricao',
                'sgbd',
                'porta',
                'status',
                'porta_login',
                'versao_atual',
                'sistema_operacional'
            ];

            const sets = [];
            const vals = [];

            for (const campo of campos) {

                if (data[campo] !== undefined) {

                    sets.push(`${campo} = ?`);
                    vals.push(data[campo]);
                }
            }

            if (sets.length) {

                vals.push(id);

                await conn.execute(
                    `
                UPDATE ambiente
                SET ${sets.join(', ')}
                WHERE id = ?
                `,
                    vals
                );
            }

            /*
             * Se foi enviada uma nova senha,
             * cria ou atualiza a credencial.
             */
            if (data.senha) {

                const senhaCriptografada =
                    this.crypto.encrypt(data.senha);

                const [credenciais] = await conn.execute(
                    `
                SELECT id
                FROM credencial_ambiente
                WHERE id_ambiente = ?
                  AND ativo = 1
                ORDER BY id DESC
                LIMIT 1
                `,
                    [id]
                );

                if (credenciais[0]) {

                    await conn.execute(
                        `
                    UPDATE credencial_ambiente
                    SET usuario = ?,
                        senha_criptografado = ?,
                        ativo = 1
                    WHERE id = ?
                    `,
                        [
                            data.usuario,
                            senhaCriptografada,
                            credenciais[0].id
                        ]
                    );

                } else {

                    await conn.execute(
                        `
                    INSERT INTO credencial_ambiente (
                        id_ambiente,
                        usuario,
                        senha_criptografado,
                        ativo
                    )
                    VALUES (?, ?, ?, 1)
                    `,
                        [
                            id,
                            data.usuario,
                            senhaCriptografada
                        ]
                    );
                }
            }

            const [resultado] = await conn.execute(
                `
            SELECT *
            FROM ambiente
            WHERE id = ?
            `,
                [id]
            );

            return resultado[0];
        });
    }

    async inativar(id) {

        await this.obter(id);

        await this.db.query(`
            UPDATE ambiente
            SET status = 'INATIVO'
            WHERE id = ?
        `, [id]);

        await this.db.query(`
            UPDATE credencial_ambiente
            SET ativo = 0
            WHERE id_ambiente = ?
        `, [id]);

        return this.obter(id);
    }

    async excluir(id) {

        await this.obter(id);

        /*
         * Remove primeiro a credencial,
         * depois o ambiente.
         */
        await this.db.query(`
            DELETE FROM credencial_ambiente
            WHERE id_ambiente = ?
        `, [id]);

        await this.db.query(`
            DELETE FROM ambiente
            WHERE id = ?
        `, [id]);

        return {
            message: 'Ambiente excluído'
        };
    }

    async testarConexao(data) {

        if (!data) {
            return {
                sucesso: false,
                mensagem: 'Dados de conexão não informados.'
            };
        }

        if (
            !data.ip ||
            !data.porta ||
            !data.usuario ||
            !data.senha
        ) {
            return {
                sucesso: false,
                mensagem:
                    'IP, porta, usuário e senha são obrigatórios.'
            };
        }

        try {

            const mysql = require('mysql2/promise');

            const connection =
                await mysql.createConnection({
                    host: data.ip,
                    port: Number(data.porta),
                    user: data.usuario,
                    password: data.senha,
                    connectTimeout: 5000
                });

            await connection.ping();
            await connection.end();

            return {
                sucesso: true,
                mensagem: 'Conexão realizada com sucesso.'
            };

        } catch (error) {

            return {
                sucesso: false,
                mensagem:
                    `Falha na conexão: ${error.message}`
            };
        }
    }

    async testar(id) {

        const ambiente = await this.obter(id);

        const [credenciais] = await this.db.query(`
            SELECT *
            FROM credencial_ambiente
            WHERE id_ambiente = ?
              AND ativo = 1
            ORDER BY id DESC
            LIMIT 1
        `, [id]);

        if (!credenciais[0]) {
            return {
                sucesso: false,
                mensagem: 'Nenhuma credencial ativa encontrada.'
            };
        }

        try {

            const senha =
                this.crypto.decrypt(
                    credenciais[0].senha_criptografado
                );

            const mysql = require('mysql2/promise');

            const connection =
                await mysql.createConnection({
                    host: ambiente.ip,
                    port: Number(ambiente.porta),
                    user: credenciais[0].usuario,
                    password: senha,
                    connectTimeout: 5000
                });

            await connection.ping();
            await connection.end();

            return {
                sucesso: true,
                mensagem:
                    'Conexão realizada com sucesso.'
            };

        } catch (error) {

            return {
                sucesso: false,
                mensagem:
                    `Falha na conexão: ${error.message}`
            };
        }
    }
}

Injectable()(AmbientesService);

Inject(DatabaseService)(AmbientesService, undefined, 0);

Inject(CryptoService)(AmbientesService, undefined, 1);

module.exports = {
    AmbientesService
};