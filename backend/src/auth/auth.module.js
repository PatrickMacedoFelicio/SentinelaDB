const { Module }=require('@nestjs/common');
const { ConfigModule, ConfigService }=require('@nestjs/config');
const { JwtModule, JwtService }=require('@nestjs/jwt');
const { DatabaseModule }=require('../database/database.module');
const { AuthController }=require('./auth.controller');
const { AuthService }=require('./auth.service');
const { JwtAuthGuard }=require('./auth.guard');
const { RoleGuard }=require('./role.guard');
class AuthModule {}
Module({
 imports:[DatabaseModule,ConfigModule,JwtModule.registerAsync({
  imports:[ConfigModule],inject:[ConfigService],
  useFactory:c=>({secret:c.get('JWT_SECRET'),signOptions:{expiresIn:c.get('JWT_EXPIRES_IN')||'8h'}})
 })],
 controllers:[AuthController],providers:[AuthService,JwtAuthGuard,RoleGuard],
 exports:[AuthService,JwtAuthGuard,RoleGuard,JwtModule]
})(AuthModule);
module.exports={AuthModule};
