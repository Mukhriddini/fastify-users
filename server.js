const path = require('node:path');
const fastify = require('fastify')({ logger: true });

// Раздача статики из папки public
// (@fastify/static — новое название модуля fastify-static)
fastify.register(require('@fastify/static'), {
  root: path.join(__dirname, 'public'),
  prefix: '/static/',
});

// Шаблонизатор Pug
fastify.register(require('@fastify/view'), {
  engine: { pug: require('pug') },
  root: path.join(__dirname, 'views'),
});

// Разбор данных HTML-формы (application/x-www-form-urlencoded)
fastify.register(require('@fastify/formbody'));

// Массив пользователей
const users = [
  { id: 1, name: 'Иван Петров', email: 'ivan@example.com' },
  { id: 2, name: 'Анна Смирнова', email: 'anna@example.com' },
  { id: 3, name: 'Олег Кузнецов', email: 'oleg@example.com' },
];

fastify.get('/', (request, reply) => reply.redirect('/users'));

// Список пользователей
fastify.get('/users', (request, reply) => {
  return reply.view('users.pug', { users });
});

// Форма создания пользователя
fastify.get('/users/create', (request, reply) => {
  return reply.view('create.pug', { values: {} });
});

// Добавление пользователя
fastify.post('/users', (request, reply) => {
  const body = request.body || {};
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply.code(400).view('create.pug', {
      error: 'Введите имя и корректный email',
      values: { name, email },
    });
  }

  const id = users.length ? Math.max(...users.map((user) => user.id)) + 1 : 1;
  users.push({ id, name, email });

  // 303: после POST браузер откроет список обычным GET-запросом
  return reply.redirect('/users', 303);
});

const start = async () => {
  try {
    await fastify.listen({ port: Number(process.env.PORT) || 3000 });
  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
};

start();
