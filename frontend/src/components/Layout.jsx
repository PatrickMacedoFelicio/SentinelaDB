import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context';

const links = [['/', 'Dashboard'],
['/usuarios-mysql', 'Usuários MySQL'],
['/ambientes', 'Ambientes'],
['/historico', 'Histórico']];

export default function Layout() {
    const { user, logout } = useAuth(); const nav = useNavigate();

    return <div className="app"><aside>
        <div className="brand">
            <div className="logo">S</div>
            <div><b>Sentinela</b><small>DB 1.0</small></div>
        </div>
        <nav>{links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}</nav>
        <div className="profile"><b>{user?.nome || user?.login}</b><small>{user?.login}</small>
            <button onClick={() => { logout(); nav('/login') }}>Sair</button>
        </div>
    </aside>
        <main>
            <Outlet />
        </main>
    </div>
}
