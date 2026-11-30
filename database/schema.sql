CREATE DATABASE IF NOT EXISTS sentinela_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sentinela_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS concessao_permissao, concessao_periodo, permissao_concedida,
  concessao_acesso, usuario_mysql, credencial_ambiente, historico_execucao,
  ambiente_versao, ambiente, usuario_privilegio, privilegio_sistema,
  usuario_sistema, usuario, funcao, setor;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE setor (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE funcao (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE usuario (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  id_setor BIGINT UNSIGNED NULL,
  id_funcao BIGINT UNSIGNED NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuario_setor FOREIGN KEY (id_setor) REFERENCES setor(id),
  CONSTRAINT fk_usuario_funcao FOREIGN KEY (id_funcao) REFERENCES funcao(id)
) ENGINE=InnoDB;

CREATE TABLE usuario_sistema (
  id BIGINT UNSIGNED PRIMARY KEY,
  login VARCHAR(80) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  ultimo_login_em DATETIME NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuario_sistema_usuario FOREIGN KEY (id) REFERENCES usuario(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE privilegio_sistema (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL UNIQUE,
  descricao VARCHAR(255) NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE usuario_privilegio (
  id_usuario BIGINT UNSIGNED NOT NULL,
  id_privilegio BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (id_usuario, id_privilegio),
  CONSTRAINT fk_up_usuario FOREIGN KEY (id_usuario) REFERENCES usuario_sistema(id) ON DELETE CASCADE,
  CONSTRAINT fk_up_privilegio FOREIGN KEY (id_privilegio) REFERENCES privilegio_sistema(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE ambiente (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL UNIQUE,
  ip VARCHAR(255) NOT NULL,
  tipo_ambiente ENUM('DESENVOLVIMENTO','HOMOLOGACAO','PRODUCAO','OUTRO') NOT NULL,
  tipo_login VARCHAR(50) NULL,
  usuario VARCHAR(100) NULL,
  descricao TEXT NULL,
  sgbd VARCHAR(50) NOT NULL DEFAULT 'MySQL',
  porta INT UNSIGNED NOT NULL DEFAULT 3306,
  status ENUM('ATIVO','INATIVO') NOT NULL DEFAULT 'ATIVO',
  porta_login INT UNSIGNED NULL,
  versao_atual VARCHAR(50) NULL,
  sistema_operacional VARCHAR(100) NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE ambiente_versao (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_ambiente BIGINT UNSIGNED NOT NULL,
  versao VARCHAR(50) NOT NULL,
  observacao VARCHAR(255) NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ambiente_versao_ambiente FOREIGN KEY (id_ambiente) REFERENCES ambiente(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE credencial_ambiente (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_ambiente BIGINT UNSIGNED NOT NULL,
  usuario VARCHAR(100) NOT NULL,
  segredo_cifrado TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_credencial_ambiente FOREIGN KEY (id_ambiente) REFERENCES ambiente(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE usuario_mysql (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_ambiente BIGINT UNSIGNED NOT NULL,
  usuario VARCHAR(100) NOT NULL,
  host VARCHAR(255) NOT NULL DEFAULT '%',
  tipo_acesso VARCHAR(50) NULL,
  id_responsavel BIGINT UNSIGNED NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_usuario_mysql UNIQUE (id_ambiente, usuario, host),
  CONSTRAINT fk_um_ambiente FOREIGN KEY (id_ambiente) REFERENCES ambiente(id) ON DELETE CASCADE,
  CONSTRAINT fk_um_responsavel FOREIGN KEY (id_responsavel) REFERENCES usuario(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE concessao_acesso (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_usuario_mysql BIGINT UNSIGNED NOT NULL,
  objeto_tipo VARCHAR(30) NOT NULL DEFAULT 'DATABASE',
  objeto_nome VARCHAR(255) NOT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_concessao_usuario_mysql FOREIGN KEY (id_usuario_mysql) REFERENCES usuario_mysql(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE permissao_concedida (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE concessao_permissao (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_concessao BIGINT UNSIGNED NOT NULL,
  id_permissao BIGINT UNSIGNED NOT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cp_concessao FOREIGN KEY (id_concessao) REFERENCES concessao_acesso(id) ON DELETE CASCADE,
  CONSTRAINT fk_cp_permissao FOREIGN KEY (id_permissao) REFERENCES permissao_concedida(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE concessao_periodo (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_concessao BIGINT UNSIGNED NOT NULL,
  inicio_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expiracao_em DATETIME NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT fk_cperiodo_concessao FOREIGN KEY (id_concessao) REFERENCES concessao_acesso(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE historico_execucao (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_usuario_sistema BIGINT UNSIGNED NOT NULL,
  id_ambiente BIGINT UNSIGNED NULL,
  id_credencial_ambiente BIGINT UNSIGNED NULL,
  operacao VARCHAR(50) NOT NULL,
  entidade VARCHAR(80) NULL,
  id_entidade BIGINT UNSIGNED NULL,
  comando_sql TEXT NULL,
  resultado ENUM('SUCESSO','ERRO') NOT NULL,
  mensagem TEXT NULL,
  executado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hist_usuario FOREIGN KEY (id_usuario_sistema) REFERENCES usuario_sistema(id),
  CONSTRAINT fk_hist_ambiente FOREIGN KEY (id_ambiente) REFERENCES ambiente(id) ON DELETE SET NULL,
  CONSTRAINT fk_hist_credencial FOREIGN KEY (id_credencial_ambiente) REFERENCES credencial_ambiente(id) ON DELETE SET NULL,
  INDEX idx_hist_data (executado_em),
  INDEX idx_hist_usuario (id_usuario_sistema),
  INDEX idx_hist_ambiente (id_ambiente)
) ENGINE=InnoDB;

INSERT INTO setor (nome) VALUES ('Tecnologia'), ('Banco de Dados'), ('Desenvolvimento')
  ON DUPLICATE KEY UPDATE nome = VALUES(nome);

INSERT INTO funcao (nome) VALUES ('Administrador'), ('DBA'), ('Desenvolvedor'), ('Analista')
  ON DUPLICATE KEY UPDATE nome = VALUES(nome);

INSERT INTO privilegio_sistema (nome, descricao) VALUES
 ('ADMIN','Acesso administrativo completo'),
 ('AMBIENTES','Gerenciar ambientes'),
 ('USUARIOS_MYSQL','Gerenciar usuários MySQL'),
 ('PERMISSOES','Conceder e revogar permissões'),
 ('HISTORICO','Consultar histórico'),
 ('USUARIOS_SISTEMA','Gerenciar usuários do sistema')
 ON DUPLICATE KEY UPDATE descricao = VALUES(descricao);

INSERT INTO permissao_concedida (nome) VALUES
 ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('EXECUTE'),('CREATE'),('ALTER'),('DROP'),('ALL PRIVILEGES')
 ON DUPLICATE KEY UPDATE nome = VALUES(nome);
