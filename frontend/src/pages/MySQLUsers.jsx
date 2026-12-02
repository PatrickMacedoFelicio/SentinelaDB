import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function MySQLUsers() {
    const [usuarios, setUsuarios] = useState([]);
    const [ambientes, setAmbientes] = useState([]);

    const [form, setForm] = useState({
        id_ambiente: '',
        usuario: '',
        senha: '',
        host: '%',      
        tipo_acesso: 'Pessoal'
    });

    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState('');
    const [carregando, setCarregando] = useState(false);

    // Modal de alteração de senha
    const [modalSenha, setModalSenha] = useState(false);
    const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);
    const [novaSenha, setNovaSenha] = useState('');
    const [alterandoSenha, setAlterandoSenha] = useState(false);

    // Modal de alteração de nome
    const [modalNome, setModalNome] = useState(false);
    const [novoUsuario, setNovoUsuario] = useState('');
    const [alterandoNome, setAlterandoNome] = useState(false);

    useEffect(() => {
        carregarDados();
    }, []);

    const carregarDados = async () => {
        try {
            const [usuariosResponse, ambientesResponse] = await Promise.all([
                api.get('/usuarios-mysql'),
                api.get('/ambientes')
            ]);

            setUsuarios(usuariosResponse.data);
            setAmbientes(ambientesResponse.data);

        } catch (error) {
            console.error(error);
            setErro(
                error.response?.data?.message ||
                'Não foi possível carregar os dados.'
            );
        }
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const cadastrarUsuario = async (e) => {
        e.preventDefault();

        setErro('');
        setSucesso('');
        setCarregando(true);

        try {
            await api.post('/usuarios-mysql', form);

            setSucesso('Usuário MySQL criado com sucesso!');

            setForm({
                id_ambiente: '',
                usuario: '',
                senha: '',
                host: '%',
                tipo_acesso: 'Pessoal'
            });

            await carregarDados();

        } catch (error) {
            console.error(error);

            setErro(
                error.response?.data?.message ||
                'Não foi possível cadastrar o usuário.'
            );

        } finally {
            setCarregando(false);
        }
    };

    // ==============================
    // ALTERAR SENHA
    // ==============================

    const abrirModalSenha = (usuario) => {
        setUsuarioSelecionado(usuario);
        setNovaSenha('');
        setErro('');
        setSucesso('');
        setModalSenha(true);
    };

    const fecharModalSenha = () => {
        if (alterandoSenha) return;

        setModalSenha(false);
        setUsuarioSelecionado(null);
        setNovaSenha('');
    };

    const alterarSenha = async () => {
        if (!novaSenha) {
            setErro('Informe a nova senha.');
            return;
        }

        setErro('');
        setSucesso('');
        setAlterandoSenha(true);

        try {
            await api.patch(
                `/usuarios-mysql/${usuarioSelecionado.id}/senha`,
                {
                    senha: novaSenha
                }
            );

            setSucesso('Senha alterada com sucesso!');
            setNovaSenha('');

            setTimeout(() => {
                fecharModalSenha();
                setSucesso('');
            }, 1200);

        } catch (error) {
            console.error(error);

            setErro(
                error.response?.data?.message ||
                'Não foi possível alterar a senha.'
            );

        } finally {
            setAlterandoSenha(false);
        }
    };

    // ==============================
    // ALTERAR NOME
    // ==============================

    const abrirModalNome = (usuario) => {
        setUsuarioSelecionado(usuario);
        setNovoUsuario(usuario.usuario);
        setErro('');
        setSucesso('');
        setModalNome(true);
    };

    const fecharModalNome = () => {
        if (alterandoNome) return;

        setModalNome(false);
        setUsuarioSelecionado(null);
        setNovoUsuario('');
    };

    const alterarNome = async () => {
        if (!novoUsuario.trim()) {
            setErro('Informe o novo nome do usuário.');
            return;
        }

        if (novoUsuario === usuarioSelecionado.usuario) {
            setErro('O novo nome deve ser diferente do nome atual.');
            return;
        }

        setErro('');
        setSucesso('');
        setAlterandoNome(true);

        try {
            await api.patch(
                `/usuarios-mysql/${usuarioSelecionado.id}/nome`,
                {
                    usuario: novoUsuario.trim()
                }
            );

            setSucesso('Nome do usuário alterado com sucesso!');

            await carregarDados();

            setTimeout(() => {
                fecharModalNome();
                setSucesso('');
            }, 1200);

        } catch (error) {
            console.error(error);

            setErro(
                error.response?.data?.message ||
                'Não foi possível alterar o nome do usuário.'
            );

        } finally {
            setAlterandoNome(false);
        }
    };

    return (
        <div className="page">

            <div className="page-header">
                <div>
                    <h1>Usuários MySQL</h1>
                    <p>
                        Gerencie contas existentes nos ambientes cadastrados.
                    </p>
                </div>
            </div>

            {erro && !modalSenha && !modalNome && (
                <div className="alert error">
                    {erro}
                </div>
            )}

            {sucesso && !modalSenha && !modalNome && (
                <div className="alert success">
                    {sucesso}
                </div>
            )}

            <div className="content-grid">

                {/* ============================== */}
                {/* CADASTRAR USUÁRIO */}
                {/* ============================== */}

                <div className="card">
                    <h2>Criar usuário</h2>

                    <form onSubmit={cadastrarUsuario}>

                        <label>Ambiente</label>

                        <select
                            name="id_ambiente"
                            value={form.id_ambiente}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Selecione</option>

                            {ambientes.map((ambiente) => (
                                <option
                                    key={ambiente.id}
                                    value={ambiente.id}
                                >
                                    {ambiente.nome}
                                </option>
                            ))}
                        </select>

                        <label>Usuário</label>

                        <input
                            type="text"
                            name="usuario"
                            value={form.usuario}
                            onChange={handleChange}
                            placeholder="Ex.: joao.silva"
                            required
                        />

                        <label>Senha</label>

                        <input
                            type="password"
                            name="senha"
                            value={form.senha}
                            onChange={handleChange}
                            placeholder="Senha do usuário MySQL"
                            required
                        />

                        <label>Host</label>

                        <input
                            type="text"
                            name="host"
                            value={form.host}
                            onChange={handleChange}
                            placeholder="%"
                            required
                        />

                        <small>
                            Use % para permitir conexão de qualquer host.
                        </small>

                        <label>Tipo</label>

                        <select
                            name="tipo_acesso"
                            value={form.tipo_acesso}
                            onChange={handleChange}
                        >
                            <option value="Pessoal">Pessoal</option>
                            <option value="Sistema">Sistema</option>
                            <option value="Aplicação">Aplicação</option>
                        </select>

                        <button
                            type="submit"
                            disabled={carregando}
                        >
                            {carregando ? 'Cadastrando...' : 'Cadastrar'}
                        </button>

                    </form>
                </div>

                {/* ============================== */}
                {/* USUÁRIOS CADASTRADOS */}
                {/* ============================== */}

                <div className="card">
                    <h2>Usuários cadastrados</h2>

                    {usuarios.length === 0 ? (
                        <p>Nenhum usuário cadastrado.</p>
                    ) : (
                        usuarios.map((usuario) => (
                            <div
                                key={usuario.id}
                                className="user-row"
                            >
                                <div className="user-info">

                                    <strong>
                                        {usuario.usuario}@{usuario.host}
                                    </strong>

                                    <span>
                                        {usuario.ambiente}
                                    </span>

                                    <span>
                                        {usuario.tipo_acesso}
                                    </span>

                                </div>

                                <div className="user-actions">

                                    <button
                                        type="button"
                                        className="secondary"
                                        onClick={() =>
                                            abrirModalNome(usuario)
                                        }
                                    >
                                        Alterar nome
                                    </button>

                                    <button
                                        type="button"
                                        className="secondary"
                                        onClick={() =>
                                            abrirModalSenha(usuario)
                                        }
                                    >
                                        Alterar senha
                                    </button>

                                </div>
                            </div>
                        ))
                    )}
                </div>

            </div>

            {/* ============================== */}
            {/* MODAL ALTERAR NOME */}
            {/* ============================== */}

            {modalNome && (
                <div className="modal-overlay">

                    <div className="modal">

                        <h2>Alterar nome</h2>

                        <p>
                            Usuário atual:{' '}
                            <strong>
                                {usuarioSelecionado?.usuario}
                                @{usuarioSelecionado?.host}
                            </strong>
                        </p>

                        <label>Novo nome do usuário</label>

                        <input
                            type="text"
                            value={novoUsuario}
                            onChange={(e) =>
                                setNovoUsuario(e.target.value)
                            }
                            placeholder="Ex.: novo.usuario"
                            disabled={alterandoNome}
                            autoFocus
                        />

                        {erro && (
                            <div className="alert error">
                                {erro}
                            </div>
                        )}

                        {sucesso && (
                            <div className="alert success">
                                {sucesso}
                            </div>
                        )}

                        <div className="modal-actions">

                            <button
                                type="button"
                                className="secondary"
                                onClick={fecharModalNome}
                                disabled={alterandoNome}
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                onClick={alterarNome}
                                disabled={alterandoNome}
                            >
                                {alterandoNome
                                    ? 'Alterando...'
                                    : 'Alterar nome'}
                            </button>

                        </div>

                    </div>

                </div>
            )}

            {/* ============================== */}
            {/* MODAL ALTERAR SENHA */}
            {/* ============================== */}

            {modalSenha && (
                <div className="modal-overlay">

                    <div className="modal">

                        <h2>Alterar senha</h2>

                        <p>
                            Usuário:{' '}
                            <strong>
                                {usuarioSelecionado?.usuario}
                                @{usuarioSelecionado?.host}
                            </strong>
                        </p>

                        <label>Nova senha</label>

                        <input
                            type="password"
                            value={novaSenha}
                            onChange={(e) =>
                                setNovaSenha(e.target.value)
                            }
                            placeholder="Digite a nova senha"
                            disabled={alterandoSenha}
                            autoFocus
                        />

                        {erro && (
                            <div className="alert error">
                                {erro}
                            </div>
                        )}

                        {sucesso && (
                            <div className="alert success">
                                {sucesso}
                            </div>
                        )}

                        <div className="modal-actions">

                            <button
                                type="button"
                                className="secondary"
                                onClick={fecharModalSenha}
                                disabled={alterandoSenha}
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                onClick={alterarSenha}
                                disabled={alterandoSenha}
                            >
                                {alterandoSenha
                                    ? 'Alterando...'
                                    : 'Alterar senha'}
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}
