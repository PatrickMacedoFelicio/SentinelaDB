const {
  Controller,
  Post,
  Body,
  Inject
} = require('@nestjs/common');

const { AuthService } = require('./auth.service');

class AuthController {
  constructor(auth) {
    this.auth = auth;
  }

  async login(body) {
    return this.auth.login(
      body?.login,
      body?.senha
    );
  }
}

Controller('auth')(AuthController);

/*
 * Injeção do AuthService
 */
Inject(AuthService)(
  AuthController,
  undefined,
  0
);

/*
 * POST /auth/login
 */
Post('login')(
  AuthController.prototype,
  'login',
  Object.getOwnPropertyDescriptor(
    AuthController.prototype,
    'login'
  )
);

/*
 * @Body()
 */
Body()(
  AuthController.prototype,
  'login',
  0
);

module.exports = {
  AuthController
};