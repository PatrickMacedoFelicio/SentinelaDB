const { Controller, Get, Post, Patch, Param, Body, Req, UseGuards, Inject } = require('@nestjs/common');

const {
    UsuariosMySQLService
} = require('./usuarios-mysql.service');

const {
    JwtAuthGuard
} = require('../auth/auth.guard');


class UsuariosMySQLController {

    constructor(service) {
        this.service = service;
    }

    async listar() {
        return this.service.listar();
    }

    async obter(id) {
        return this.service.obter(Number(id));
    }

    async criar(body, req) {
        return this.service.criar(
            body,
            req.user.sub
        );
    }

    async alterarSenha(id, body, req) {
        return this.service.alterarSenha(
            Number(id),
            body.senha,
            req.user.sub
        );
    }

    async alterarNome(id, body, req) {
        return this.service.alterarNome(
            Number(id),
            body.usuario,
            req.user.sub
        );
    }
}


Controller('usuarios-mysql')(UsuariosMySQLController);

Inject(UsuariosMySQLService)(
    UsuariosMySQLController,
    undefined,
    0
);

UseGuards(JwtAuthGuard)(
    UsuariosMySQLController
);


// GET /api/usuarios-mysql
Get('')(
    UsuariosMySQLController.prototype,
    'listar',
    Object.getOwnPropertyDescriptor(
        UsuariosMySQLController.prototype,
        'listar'
    )
);


// GET /api/usuarios-mysql/:id
Get(':id')(
    UsuariosMySQLController.prototype,
    'obter',
    Object.getOwnPropertyDescriptor(
        UsuariosMySQLController.prototype,
        'obter'
    )
);

Param('id')(
    UsuariosMySQLController.prototype,
    'obter',
    0
);


// POST /api/usuarios-mysql
Post('')(
    UsuariosMySQLController.prototype,
    'criar',
    Object.getOwnPropertyDescriptor(
        UsuariosMySQLController.prototype,
        'criar'
    )
);

Body()(
    UsuariosMySQLController.prototype,
    'criar',
    0
);

Req()(
    UsuariosMySQLController.prototype,
    'criar',
    1
);


// PATCH /api/usuarios-mysql/:id/senha
Patch(':id/senha')(
    UsuariosMySQLController.prototype,
    'alterarSenha',
    Object.getOwnPropertyDescriptor(
        UsuariosMySQLController.prototype,
        'alterarSenha'
    )
);

Param('id')(
    UsuariosMySQLController.prototype,
    'alterarSenha',
    0
);

Body()(
    UsuariosMySQLController.prototype,
    'alterarSenha',
    1
);

Req()(
    UsuariosMySQLController.prototype,
    'alterarSenha',
    2
);


// PATCH /api/usuarios-mysql/:id/nome
Patch(':id/nome')(
    UsuariosMySQLController.prototype,
    'alterarNome',
    Object.getOwnPropertyDescriptor(
        UsuariosMySQLController.prototype,
        'alterarNome'
    )
);

Param('id')(
    UsuariosMySQLController.prototype,
    'alterarNome',
    0
);

Body()(
    UsuariosMySQLController.prototype,
    'alterarNome',
    1
);

Req()(
    UsuariosMySQLController.prototype,
    'alterarNome',
    2
);


module.exports = {
    UsuariosMySQLController
};
