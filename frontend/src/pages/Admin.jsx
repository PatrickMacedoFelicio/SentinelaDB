import React from 'react';import {Page,Card} from '../components/UI';
export default function Admin(){return <Page title="Administração" subtitle="Configurações e recursos administrativos do Sentinela."><div className="grid"><Card title="Usuários do sistema" value="Gerenciar"/><Card title="Privilégios" value="RBAC"/><Card title="Auditoria" value="Ativa"/></div></Page>}
