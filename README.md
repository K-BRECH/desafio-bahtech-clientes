# Desafio Prático Bahtech — CRUD de Clientes

CRUD de clientes em tela única, com cadastro, edição, inativação/reativação, filtros e busca automática de endereço pelo CEP.

**Stack:** Java 17 · Spring Boot 3 (Web + JPA) · MySQL 8 · HTML, CSS e JavaScript puros.

## Como rodar

1. **Crie o banco e a tabela** executando o script `database/schema.sql` no MySQL:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
2. **Configure a conexão** (padrão: `localhost:3306`, usuário `root`, senha `root`). Para mudar, defina variáveis de ambiente
   `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e `DB_PASSWORD`, ou edite `src/main/resources/application.properties`.
3. **Inicie a aplicação** (precisa de JDK 17+ e Maven):
   ```bash
   mvn spring-boot:run
   ```
4. Abra **http://localhost:8080**.

## Funcionalidades

- Botão **Novo cliente** abre um modal com todos os campos (complemento é opcional).
- **Filtros** por nome e CPF, que atualizam enquanto você digita.
- **Tabela** com nome, CPF, telefone e endereço completo, com os botões **Editar** e **Inativar** (exclusão lógica: o registro é mantido e pode ser reativado).
- Validação de CPF (dígitos verificadores), máscaras de CPF, telefone e CEP, e CPF único no banco.
- Ao digitar o CEP, cidade, estado (e também rua e bairro) são preenchidos pela API ViaCEP.
- Layout responsivo: em telas pequenas a tabela vira uma lista de cartões.

## API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/clientes?nome=&cpf=` | Lista e filtra |
| POST | `/api/clientes` | Cadastra |
| PUT | `/api/clientes/{id}` | Edita |
| PATCH | `/api/clientes/{id}/status` | Inativa/reativa (`{"ativo": false}`) |

## Estrutura

```
database/schema.sql                      script de criação do banco e da tabela
src/main/java/br/com/bahtech/clientes/   entidade, repositório, validação e controller
src/main/resources/static/               index.html, style.css, app.js
```
