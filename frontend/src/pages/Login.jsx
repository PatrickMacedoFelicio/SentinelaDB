import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context';

export default function Login() {
    const { login } = useAuth();
    const nav = useNavigate();
    const loc = useLocation();
    const [from] = [loc.state?.from || '/'];
    const [form, setForm] = useState({ login: 'admin', senha: 'Admin@123' });
    const [error, setError] = useState('');

    async function submit(e) {
        e.preventDefault(); setError('');
        try { await login(form.login, form.senha); nav(from, { replace: true }) } catch (err) { setError(err.response?.data?.message || 'Login ou senha inválidos.'); }
    }

    return <div className="login">
        <div className="login-card">
            <div className="brand center">
                <div className="logo">S</div>
                <div><b>Sentinela</b>
                    <small>DB 1.0</small>
                </div>
            </div>
            <div className="shield">⌁</div>
            <h1>Bem-vindo ao Sentinela</h1>
            <p>Faça login para acessar o gerenciamento de ambientes e acessos.</p>
            <form onSubmit={submit}>
                <label>Usuário<input value={form.login} onChange={e => setForm({ ...form, login: e.target.value })} /></label>
                <label>Senha<input type="password" value={form.senha} onChange={e => setForm({ ...form, senha: e.target.value })} />
                </label>{error && <div className="error">{error}</div>}
                <button className="primary">Entrar</button>
            </form>
            <small className="hint">Ambiente de desenvolvimento</small>
        </div>
    </div>
}
