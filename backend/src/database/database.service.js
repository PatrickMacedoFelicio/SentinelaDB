const { Injectable, Inject } = require('@nestjs/common');
const { ConfigService } = require('@nestjs/config');
const mysql = require('mysql2/promise');

class DatabaseService {
  constructor(config) {
    const cfg = {
      host: config.get('DB_HOST'), port: Number(config.get('DB_PORT') || 3306),
      user: config.get('DB_USER'), database: config.get('DB_NAME'),
      password: config.get('DB_PASSWORD')
    };
    console.log('=== CONFIGURAÇÃO DO BANCO ===');
    console.log({
      host: cfg.host, port: cfg.port, user: cfg.user, database: cfg.database,
      passwordDefined: !!cfg.password, passwordLength: cfg.password?.length
    });
    console.log('=============================');
    this.pool = mysql.createPool({
      ...cfg, waitForConnections: true,
      connectionLimit: Number(config.get('DB_POOL_SIZE') || 10), charset: 'utf8mb4'
    });
  }
  async query(sql, params = []) { return this.pool.execute(sql, params); }
  async transaction(callback) {
    const conn = await this.pool.getConnection();
    try { await conn.beginTransaction(); const result = await callback(conn); await conn.commit(); return result; }
    catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  }
  async onModuleDestroy() { await this.pool.end(); }
}
Injectable()(DatabaseService);
Inject(ConfigService)(DatabaseService, undefined, 0);
module.exports = { DatabaseService };
