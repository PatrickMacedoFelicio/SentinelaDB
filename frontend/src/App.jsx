import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login'; import Dashboard from './pages/Dashboard';
import Environments from './pages/Environments'; import MySQLUsers from './pages/MySQLUsers';
import History from './pages/History'; import Admin from './pages/Admin';
import SystemUsers from './pages/SystemUsers';

export default function App() {
    return <Routes><Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="/ambientes" element={<Environments />} />
            <Route path="/usuarios-mysql" element={<MySQLUsers />} />
            <Route path="/historico" element={<History />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/usuarios" element={<SystemUsers />} />
        </Route>
    </Routes>
}
