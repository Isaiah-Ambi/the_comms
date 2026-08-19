const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

async function start() {
  await sequelize.authenticate();
  console.log('Database connected.');
  app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}`));
}

start();