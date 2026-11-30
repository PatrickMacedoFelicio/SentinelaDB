import React from 'react';
export function Page({title,subtitle,children,action}){return <div className="page"><header><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</header>{children}</div>}
export function Card({title,value,children}){return <section className="card"><h3>{title}</h3>{value!==undefined?<div className="metric">{value}</div>:children}</section>}
export function Empty({children='Nenhum registro encontrado.'}){return <div className="empty">{children}</div>}
