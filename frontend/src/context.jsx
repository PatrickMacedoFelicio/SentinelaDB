import React, { createContext, useContext, useState } from 'react';
import api from './services/api';

const C = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('sentinela_user')) || null } catch { return null } });
    
    async function login(login, senha) {
        const { data } = await api.post('/auth/login', { login, senha });
        localStorage.setItem('sentinela_token', data.access_token);
        localStorage.setItem('sentinela_user', JSON.stringify(data.user));
        setUser(data.user); return data;
    }

    function logout() { localStorage.removeItem('sentinela_token'); localStorage.removeItem('sentinela_user'); setUser(null); }

    return <C.Provider value={{ user, authenticated: !!user, login, logout }}>{children}</C.Provider>
}

export function useAuth() { return useContext(C); }
