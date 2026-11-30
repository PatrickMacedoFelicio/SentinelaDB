const { Module } = require('@nestjs/common');
const { ConfigModule } = require('@nestjs/config');
const { CryptoService } = require('./crypto.service');

class CommonModule { }

Module({
    imports: [ConfigModule],
    providers: [CryptoService],
    exports: [CryptoService]
})
    (CommonModule);
    
module.exports = { CommonModule };
