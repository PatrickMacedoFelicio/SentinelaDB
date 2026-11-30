const {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    UseGuards,
    Inject
} = require('@nestjs/common');

const { AmbientesService } = require('./ambientes.service');
const { JwtAuthGuard } = require('../auth/auth.guard');

class AmbientesController {

    constructor(service) {
        this.service = service;
    }

    listar() {
        return this.service.listar();
    }

    obter(id) {
        return this.service.obter(Number(id));
    }

    criar(body) {
        return this.service.criar(body);
    }

    testarConexao(body) {
        return this.service.testarConexao(body);
    }

    atualizar(id, body) {
        return this.service.atualizar(Number(id), body);
    }

    inativar(id) {
        return this.service.inativar(Number(id));
    }

    excluir(id) {
        return this.service.excluir(Number(id));
    }

    testar(id) {
        return this.service.testar(Number(id));
    }
}

Controller('ambientes')(AmbientesController);

Inject(AmbientesService)(
    AmbientesController,
    undefined,
    0
);

UseGuards(JwtAuthGuard)(AmbientesController);


/* Rotas */

const rotas = [
    ['listar', '', 'GET'],
    ['obter', ':id', 'GET'],
    ['criar', '', 'POST'],
    ['testarConexao', 'testar-conexao', 'POST'],
    ['atualizar', ':id', 'PATCH'],
    ['inativar', ':id/inativar', 'PATCH'],
    ['excluir', ':id', 'DELETE'],
    ['testar', ':id/testar', 'POST']
];

for (const [metodo, caminho, tipo] of rotas) {

    const descriptor = Object.getOwnPropertyDescriptor(
        AmbientesController.prototype,
        metodo
    );

    let decorator;

    if (tipo === 'GET') decorator = Get(caminho);
    if (tipo === 'POST') decorator = Post(caminho);
    if (tipo === 'PATCH') decorator = Patch(caminho);
    if (tipo === 'DELETE') decorator = Delete(caminho);

    decorator(
        AmbientesController.prototype,
        metodo,
        descriptor
    );
}


/* Body */

Body()(
    AmbientesController.prototype,
    'criar',
    0
);

Body()(
    AmbientesController.prototype,
    'testarConexao',
    0
);

Body()(
    AmbientesController.prototype,
    'atualizar',
    1
);


/* Params */

Param('id')(
    AmbientesController.prototype,
    'obter',
    0
);

Param('id')(
    AmbientesController.prototype,
    'atualizar',
    0
);

Param('id')(
    AmbientesController.prototype,
    'inativar',
    0
);

Param('id')(
    AmbientesController.prototype,
    'excluir',
    0
);

Param('id')(
    AmbientesController.prototype,
    'testar',
    0
);

module.exports = {
    AmbientesController
};