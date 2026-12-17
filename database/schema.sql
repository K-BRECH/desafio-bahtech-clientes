-- Script de criação do banco e da tabela de clientes (MySQL 8+)
CREATE DATABASE IF NOT EXISTS bahtech_clientes
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bahtech_clientes;

CREATE TABLE IF NOT EXISTS clientes (
  id          BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(150) NOT NULL,
  cpf         CHAR(11)     NOT NULL,              -- somente dígitos
  telefone    VARCHAR(11)  NOT NULL,              -- somente dígitos
  cep         CHAR(8)      NOT NULL,              -- somente dígitos
  cidade      VARCHAR(100) NOT NULL,
  estado      CHAR(2)      NOT NULL,              -- UF
  endereco    VARCHAR(200) NOT NULL,
  bairro      VARCHAR(100) NOT NULL,
  numero      VARCHAR(20)  NOT NULL,
  complemento VARCHAR(100) NULL,
  ativo       TINYINT(1)   NOT NULL DEFAULT 1,    -- 1 = ativo, 0 = inativo (exclusão lógica)
  criado_em   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_clientes_cpf (cpf),
  KEY idx_clientes_nome (nome)
) ENGINE=InnoDB;
