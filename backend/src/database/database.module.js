const { Module } = require('@nestjs/common');
const { ConfigModule } = require('@nestjs/config');
const { DatabaseService } = require('./database.service');
class DatabaseModule {}
Module({imports:[ConfigModule],providers:[DatabaseService],exports:[DatabaseService]})(DatabaseModule);
module.exports={DatabaseModule};
