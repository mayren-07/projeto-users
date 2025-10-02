const express = require('express');
const exphbs = require('express-handlebars');
const path = require('path');


// Importando conexão e modelos
const conn = require('./db/conn');
const User = require('./models/User');
const Address = require('./models/Address');
const { Op } = require('sequelize');

const app = express();
const PORT = process.env.PORT || 9000;

const session = require('express-session');


// Configuração do Handlebars
app.engine('handlebars', exphbs.engine({
  defaultLayout: 'main',
  runtimeOptions: {
    allowProtoPropertiesByDefault: true,
    allowProtoMethodsByDefault: true,
  },
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));


const hbs = exphbs.create({
  defaultLayout: 'main',
  runtimeOptions: {
    allowProtoPropertiesByDefault: true,
    allowProtoMethodsByDefault: true,
  },
  helpers: {
    eq: (a, b) => a === b
  }
});

app.engine('handlebars', hbs.engine);
app.set('view engine', 'handlebars');

// Middleware para parsing de dados
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Configuração de sessão
app.use(session({
  secret: 'minha_chave_secreta', // troque por algo mais seguro em produção
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 1000 * 60 * 60 } // 1 hora
}));

// middleware para autenticação
function checkAuth(req, res, next) {
  if (req.session.user) {
    next();
  } else {
    res.redirect('/login');
  }
}

// Rotas de login e logout
app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
  try {
    console.log('req ', req.body)
    const { name } = req.body;

    if (!name || name.trim().length < 2) {
      return res.render('login', { error: 'Informe um nome válido' });
    }

    // Verifica se o usuário existe
    let user = await User.findOne({ where: { name: name.trim() } });

    if (!user) {
      // Cria novo usuário com ocupação "adm"
      user = await User.create({
        name: name.trim(),
        occupation: 'adm',
        newsletter: false
      });
    }

    // Salva dados do usuário na sessão
    req.session.user = {
      id: user.id,
      name: user.name,
      occupation: user.occupation
    };

    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.render('login', { error: 'Erro ao efetuar login' });
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});




// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Middleware de log das requisições
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ===============================
// ROTAS PRINCIPAIS
// ===============================


// Página inicial - Lista todos os usuários com filtros
app.get('/',checkAuth, async (req, res) => {
  try {
    const { name, occupation, newsletter } = req.query;

    // Construir filtros dinamicamente
    const where = {};
    if (name && name.trim() !== '') {
      where.name = { [Op.like]: `%${name.trim()}%` };
    }
    if (occupation && occupation.trim() !== '') {
      where.occupation = { [Op.like]: `%${occupation.trim()}%` };
    }
    if (newsletter === 'true') {
      where.newsletter = true;
    } else if (newsletter === 'false') {
      where.newsletter = false;
    }

    const users = await User.findAll({
      where,
      order: [['createdAt', 'DESC']],
      raw: true
    });

    console.log(`Encontrados ${users.length} usuários com filtros`);
    res.render('home', { 
      users,
      filters: { name, occupation, newsletter }
    });
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    res.render('home', { 
      users: [], 
      error: 'Erro ao carregar usuários',
      filters: req.query
    });
  }
});


// ===============================
// ROTAS DE USUÁRIOS
// ===============================

// Página de cadastro de usuário
app.get('/users/create',checkAuth, (req, res) => {
  res.render('adduser');
});

// Criar novo usuário
app.post('/users/create',checkAuth, async (req, res) => {
  try {
    const { name, occupation, newsletter } = req.body;
  
    // Validação básica
    if (!name || name.trim().length < 2) {
      return res.render('adduser', { 
        error: 'Nome deve ter pelo menos 2 caracteres',
        formData: { name, occupation, newsletter }
      });
    }

    const userData = {
      name: name.trim(),
      occupation: occupation ? occupation.trim() : null,
      newsletter: newsletter === 'on'
    };

    const user = await User.create(userData);
    console.log('Usuário criado:', user.toJSON());
  
    res.redirect('/');
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    res.render('adduser', { 
      error: 'Erro ao criar usuário: ' + error.message,
      formData: req.body
    });
  }
});

// Ver detalhes de um usuário
app.get('/users/:id',checkAuth, async (req, res) => {
  try {
    const { id } = req.params;
  
    const user = await User.findByPk(id, {
      include: [{
        model: Address,
        as: 'addresses'
      }]
    });

    if (!user) {
      return res.render('userview', { 
        error: 'Usuário não encontrado' 
      });
    }

    res.render('userview', { 
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    res.render('userview', { 
      error: 'Erro ao carregar usuário' 
    });
  }
});

// Página de edição de usuário
app.get('/users/edit/:id',checkAuth, async (req, res) => {
  try {
    const { id } = req.params;
  
    const user = await User.findByPk(id, {
      include: [{
        model: Address,
        as: 'addresses',
        order: [['createdAt', 'DESC']]
      }]
    });

    if (!user) {
      return res.redirect('/');
    }

    res.render('useredit', { 
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Erro ao buscar usuário para edição:', error);
    res.redirect('/');
  }
});

// Atualizar usuário
app.post('/users/update',checkAuth, async (req, res) => {
  try {
    const { id, name, occupation, newsletter } = req.body;
  
    // Validação
    if (!name || name.trim().length < 2) {
      return res.redirect(`/users/edit/${id}`);
    }

    const updateData = {
      name: name.trim(),
      occupation: occupation ? occupation.trim() : null,
      newsletter: newsletter === 'on'
    };

    const [updatedRows] = await User.update(updateData, {
      where: { id }
    });

    if (updatedRows === 0) {
      console.log('Nenhum usuário foi atualizado');
    } else {
      console.log(`Usuário ${id} atualizado com sucesso`);
    }

    res.redirect('/');
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    res.redirect(`/users/edit/${req.body.id || ''}`);
  }
});

// Excluir usuário
app.post('/users/delete/:id',checkAuth, async (req, res) => {
  try {
    const { id } = req.params;
  
    // Primeiro, deletar todos os endereços do usuário
    await Address.destroy({
      where: { userId: id }
    });
  
    // Depois, deletar o usuário
    const deletedRows = await User.destroy({
      where: { id }
    });

    if (deletedRows > 0) {
      console.log(`Usuário ${id} e seus endereços foram excluídos`);
    } else {
      console.log('Nenhum usuário foi excluído');
    }

    res.redirect('/');
  } catch (error) {
    console.error('Erro ao excluir usuário:', error);
    res.redirect('/');
  }
});

// ===============================
// ROTAS DE ENDEREÇOS
// ===============================

// Criar novo endereço
app.post('/address/create',checkAuth, async (req, res) => {
  try {
    const { userId, street, number, city } = req.body;
  
    // Validação
    if (!street || street.trim().length < 5) {
      return res.redirect(`/users/edit/${userId}`);
    }
  
    if (!city || city.trim().length < 2) {
      return res.redirect(`/users/edit/${userId}`);
    }

    const addressData = {
      street: street.trim(),
      number: number ? number.trim() : null,
      city: city.trim(),
      userId
    };

    const address = await Address.create(addressData);
    console.log('Endereço criado:', address.toJSON());
  
    res.redirect(`/users/edit/${userId}`);
  } catch (error) {
    console.error('Erro ao criar endereço:', error);
    res.redirect(`/users/edit/${req.body.userId || ''}`);
  }
});

// Excluir endereço
app.post('/address/delete',checkAuth, async (req, res) => {
  try {
    const { id, userId } = req.body;
  
    const deletedRows = await Address.destroy({
      where: { id }
    });

    if (deletedRows > 0) {
      console.log(`Endereço ${id} excluído`);
    }

    res.redirect(userId ? `/users/edit/${userId}` : '/');
  } catch (error) {
    console.error('Erro ao excluir endereço:', error);
    res.redirect('/');
  }
});

// ===============================
// TRATAMENTO DE ERROS 404
// ===============================
app.use((req, res) => {
  res.status(404).render('home', { 
    users: [],
    error: 'Página não encontrada' 
  });
});

// ===============================
// INICIALIZAÇÃO DO SERVIDOR
// ===============================
async function startServer() {
  try {
    // Sincronizar modelos com o banco de dados
    await conn.sync();
    console.log('✅ Modelos sincronizados com o banco de dados!');
  
    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
      console.log('💡 Pressione Ctrl+C para parar o servidor');
    });
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

startServer();