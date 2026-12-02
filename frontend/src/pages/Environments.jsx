import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Page, Empty } from '../components/UI';

const initialForm = {
    nome: '',
    ip: '',
    tipo_ambiente: 'DESENVOLVIMENTO',
    sgbd: 'MySQL',
    porta: 3306,
    usuario: '',
    senha: '',
    descricao: ''
};

export default function Environments() {
    const [data, setData] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editando, setEditando] = useState(null);
    const [mensagem, setMensagem] = useState('');
    const [erro, setErro] = useState('');
    const [testando, setTestando] = useState(false);
    const [salvando, setSalvando] = useState(false);

    async function load() {
        try {
            const response = await api.get('/ambientes');
            setData(response.data);
        } catch (err) {
            setErro(err.response?.data?.message || 'Não foi possível carregar os ambientes.');
        }
    }

    useEffect(() => {
        load();
    }, []);

    function handleChange(e) {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: name === 'porta' ? Number(value) : value
        }));
    }

    async function testarConexao() {
        setMensagem('');
        setErro('');
        setTestando(true);

        try {
            const response = await api.post('/ambientes/testar-conexao', {
                ip: form.ip,
                porta: form.porta,
                usuario: form.usuario,
                senha: form.senha
            });

            if (response.data.sucesso) {
                setMensagem(response.data.mensagem);
            } else {
                setErro(`Falha na conexão: ${response.data.mensagem}`);
            }
        } catch (error) {
            setErro(
                error.response?.data?.message ||
                error.response?.data?.mensagem ||
                'Erro ao testar conexão.'
            );
        } finally {
            setTestando(false);
        }
    }

    async function save(e) {
        e.preventDefault();

        setMensagem('');
        setErro('');
        setSalvando(true);

        try {
            await api.post('/ambientes', form);

            setMensagem('Ambiente cadastrado com sucesso.');

            setForm(initialForm);

            await load();
        } catch (err) {
            setErro(
                err.response?.data?.message ||
                err.response?.data?.mensagem ||
                'Não foi possível cadastrar o ambiente.'
            );
        } finally {
            setSalvando(false);
        }
    }

    async function testarAmbiente(id) {
        setMensagem('');
        setErro('');

        try {
            const response = await api.post(`/ambientes/${id}/testar`);

            if (response.data.sucesso) {
                setMensagem(response.data.mensagem);
            } else {
                setErro(response.data.mensagem);
            }
        } catch (err) {
            setErro(
                err.response?.data?.message ||
                err.response?.data?.mensagem ||
                'Falha ao testar a conexão.'
            );
        }
    }

    async function inativarAmbiente(id) {
        try {
            await api.patch(`/ambientes/${id}/inativar`);
            await load();
        } catch (err) {
            setErro(err.response?.data?.message || 'Não foi possível inativar o ambiente.');
        }
    }

    function iniciarEdicao(ambiente) {
        setEditando(ambiente.id);

        setForm({
            nome: ambiente.nome || '',
            ip: ambiente.ip || '',
            tipo_ambiente: ambiente.tipo_ambiente || 'DESENVOLVIMENTO',
            sgbd: ambiente.sgbd || 'MySQL',
            porta: ambiente.porta || 3306,
            usuario: ambiente.usuario || '',
            senha: '',
            descricao: ambiente.descricao || ''
        });

        setMensagem('');
        setErro('');
    }

    async function update(e) {
        e.preventDefault();

        setMensagem('');
        setErro('');
        setSalvando(true);

        try {
            await api.patch(`/ambientes/${editando}`, form);

            setMensagem('Ambiente atualizado com sucesso.');

            setEditando(null);
            setForm(initialForm);

            await load();

        } catch (err) {

            setErro(
                err.response?.data?.message ||
                err.response?.data?.mensagem ||
                'Não foi possível atualizar o ambiente.'
            );

        } finally {
            setSalvando(false);
        }
    }

    async function excluirAmbiente(id) {
        if (!window.confirm('Deseja realmente excluir este ambiente?')) {
            return;
        }

        try {
            await api.delete(`/ambientes/${id}`);
            await load();
        } catch (err) {
            setErro(err.response?.data?.message || 'Não foi possível excluir o ambiente.');
        }
    }

    return (
        <Page
            title="Ambientes"
            subtitle="Cadastre e gerencie os ambientes MySQL."
        >
            {mensagem && (
                <div className="success">
                    {mensagem}
                </div>
            )}

            {erro && (
                <div className="error">
                    {erro}
                </div>
            )}

            <div className="split">

                <form className="card form" onSubmit={editando ? update : save}>
                    <h2>
                        {editando ? 'Editar ambiente' : 'Cadastrar ambiente'}
                    </h2>

                    <label>
                        Nome
                        <input
                            name="nome"
                            required
                            placeholder="Ex.: MySQL Desenvolvimento"
                            value={form.nome}
                            onChange={handleChange}
                        />
                    </label>

                    <label>
                        IP / Host
                        <input
                            name="ip"
                            required
                            placeholder="Ex.: localhost"
                            value={form.ip}
                            onChange={handleChange}
                        />
                    </label>

                    <label>
                        Tipo de ambiente
                        <select
                            name="tipo_ambiente"
                            value={form.tipo_ambiente}
                            onChange={handleChange}
                        >
                            <option value="DESENVOLVIMENTO">DESENVOLVIMENTO</option>
                            <option value="HOMOLOGACAO">HOMOLOGAÇÃO</option>
                            <option value="PRODUCAO">PRODUÇÃO</option>
                            <option value="OUTRO">OUTRO</option>
                        </select>
                    </label>

                    <label>
                        SGBD
                        <select
                            name="sgbd"
                            value={form.sgbd}
                            onChange={handleChange}
                        >
                            <option value="MySQL">MySQL</option>
                        </select>
                    </label>

                    <label>
                        Porta
                        <input
                            name="porta"
                            type="number"
                            min="1"
                            max="65535"
                            value={form.porta}
                            onChange={handleChange}
                        />
                    </label>

                    <label>
                        Usuário de conexão
                        <input
                            name="usuario"
                            required
                            placeholder="Ex.: root"
                            value={form.usuario}
                            onChange={handleChange}
                        />
                    </label>

                    <label>
                        Senha de conexão
                        <input
                            name="senha"
                            type="password"
                            required={!editando}
                            placeholder={
                                editando
                                    ? 'Deixe vazio para manter a senha atual'
                                    : 'Senha do usuário MySQL'
                            }
                            value={form.senha}
                            onChange={handleChange}
                        />
                    </label>

                    <label>
                        Descrição
                        <textarea
                            name="descricao"
                            placeholder="Descrição do ambiente"
                            value={form.descricao}
                            onChange={handleChange}
                        />
                    </label>

                    <div className="actions">
                        <button
                            type="button"
                            onClick={testarConexao}
                            disabled={testando}
                        >
                            {testando ? 'Testando...' : 'Testar conexão'}
                        </button>

                        <button className="primary" type="submit" disabled={salvando}>
                            {salvando
                                ? 'Salvando...'
                                : editando
                                    ? 'Salvar alterações'
                                    : 'Cadastrar ambiente'
                            }
                        </button>

                        {editando && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditando(null);
                                    setForm(initialForm);
                                    setMensagem('');
                                    setErro('');
                                }}
                            >
                                Cancelar
                            </button>
                        )}

                    </div>
                </form>

                <section className="card">
                    <h2>Ambientes cadastrados</h2>

                    {data.length ? (
                        <>
                            <p>{data.length} ambiente(s) encontrado(s).</p>

                            <div className="table">
                                {data.map(x => (
                                    <div className="row" key={x.id}>
                                        <div>
                                            <b>{x.nome}</b>
                                            <small>
                                                {x.ip}:{x.porta}
                                            </small>
                                        </div>

                                        <span>
                                            {x.tipo_ambiente}
                                        </span>

                                        <span
                                            className={
                                                x.status === 'ATIVO'
                                                    ? 'ok'
                                                    : 'muted'
                                            }
                                        >
                                            {x.status}
                                        </span>

                                        <div className="actions">
                                            <button
                                                onClick={() => testarAmbiente(x.id)}
                                            >
                                                Testar
                                            </button>

                                            {x.status === 'ATIVO' && (
                                                <button
                                                    onClick={() =>
                                                        inativarAmbiente(x.id)
                                                    }
                                                >
                                                    Inativar
                                                </button>
                                            )}

                                            <button
                                                onClick={() =>
                                                    excluirAmbiente(x.id)
                                                }
                                            >
                                                Excluir
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => iniciarEdicao(x)}
                                            >
                                                Editar
                                            </button>

                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <Empty />
                    )}
                </section>
            </div>
        </Page>
    );
}