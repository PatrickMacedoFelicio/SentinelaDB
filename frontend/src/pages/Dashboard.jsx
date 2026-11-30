import React, { useEffect, useState } from 'react';
import { Page, Card, Empty } from '../components/UI';
import api from '../services/api';

export default function Dashboard() {
    const [a, setA] = useState([]), [u, setU] = useState([]);
    useEffect(() => {
        Promise.all([
            api.get('/ambientes'),
            api.get('/usuarios-mysql')
        ])
            .then(([x, y]) => {
                setA(x.data);
                setU(y.data);
            })
            .catch(err => {
                console.error('Erro ao carregar Dashboard:', err);
            });
    }, []);
    return <Page title="Dashboard" subtitle="Visão geral do gerenciamento de ambientes e acessos.">
        <div className="grid"><Card title="Ambientes" value={a.length} />
            <Card title="Usuários MySQL" value={u.length} />
            <Card title="Ambientes ativos" value={a.filter(x => x.status === 'ATIVO').length} />
            <Card title="Versão" value="1.0" /></div><section className="card">
            <h2>Visão geral</h2>
            <p>O Sentinela centraliza operações de administração MySQL, mantendo histórico e separando contas do sistema das contas MySQL.</p>
        </section>
    </Page>
}
