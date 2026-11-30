const { Injectable, Inject } = require('@nestjs/common');
const { ConfigService } = require('@nestjs/config');
const crypto = require('crypto');

class CryptoService {
    constructor(config) { this.key = crypto.createHash('sha256').update(config.get('JWT_SECRET') || 'sentinela').digest(); }
    encrypt(text) {
        const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', this.key, iv);
        const data = Buffer.concat([c.update(String(text), 'utf8'), c.final()]);
        return `${iv.toString('base64')}.${c.getAuthTag().toString('base64')}.${data.toString('base64')}`;
    }
    decrypt(value) {
        const [ivB, tagB, dataB] = String(value).split('.');
        const d = crypto.createDecipheriv('aes-256-gcm', this.key, Buffer.from(ivB, 'base64'));
        d.setAuthTag(Buffer.from(tagB, 'base64'));
        return Buffer.concat([d.update(Buffer.from(dataB, 'base64')), d.final()]).toString('utf8');
    }
}
Injectable()(CryptoService);

Inject(ConfigService)(CryptoService, undefined, 0);

module.exports = { CryptoService };
