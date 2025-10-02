# 📋 Sistema de Usuários

Projeto de gerenciamento de usuários com **Node.js + Express + Sequelize + Handlebars**.
Permite cadastrar, listar, editar e excluir usuários e seus endereços.
Inclui **autenticação de login simples com sessão** e **filtro de busca**.

---

## 🚀 Como rodar o projeto

### 1. Clone o repositório

```bash
git clone https://github.com/mayren-07/projeto-users.git
cd projeto-users
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Rode a aplicação

```bash
npm run dev
```

Por padrão, o servidor roda em:

👉 [http://localhost:9000](http://localhost:9000)

---

## 🔑 Autenticação de Usuários

- O sistema exige **login** para acessar as páginas.
- A tela de login (`/login`) pede apenas o **nome**.
- Se o nome existir no banco, o usuário é autenticado.
- Se não existir, um novo usuário é criado automaticamente com ocupação `"adm"`.
- O usuário logado fica salvo na sessão.
- O botão **🚪 Sair** destrói a sessão e redireciona para a tela de login.

---

## 🔍 Filtros de Busca

Na tela principal (`/`), é possível filtrar usuários por:

- **Nome**
- **Ocupação**
- **Newsletter (Sim/Não)**

Os filtros usam query params (`?name=...&occupation=...&newsletter=...`).

---

## 👤 Funcionalidades principais

- ✅ **Login com sessão**
- ✅ **Listagem de usuários (apenas autenticado)**
- ✅ **Cadastro de novo usuário**
- ✅ **Edição de usuário**
- ✅ **Exclusão de usuário e endereços associados**
- ✅ **Cadastro e exclusão de endereços**
- ✅ **Busca e filtros avançados**
- ✅ **Botão de logout**
- ✅ **Validações básicas (nome, ocupação, endereço)**

---

## 🛠 Tecnologias utilizadas

- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/)
- [Sequelize](https://sequelize.org/)
- [Handlebars](https://handlebarsjs.com/)
- [Express-Session](https://www.npmjs.com/package/express-session)

---

## 📸 Telas principais

- **Login:** autenticação por nome.
- **Lista de usuários:** com filtros e ações.
- **Cadastro/Edição:** formulários para usuários e endereços.
