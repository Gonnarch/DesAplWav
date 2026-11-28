const bcrypt = require('bcryptjs');
const { Role, User } = require('../models');

// Crea los roles base y el usuario ADMIN si todavía no existen
module.exports = async () => {
  const [admin] = await Role.findOrCreate({ where: { nombre: 'ADMIN' } });
  await Role.findOrCreate({ where: { nombre: 'CUSTOMER' } });

  const email = process.env.ADMIN_EMAIL || 'admin@marketplace.com';
  const exists = await User.findOne({ where: { email } });
  if (!exists) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin123*', 10);
    await User.create({ nombre: 'Administrador', email, password: hash, roleId: admin.id });
    console.log(`Usuario ADMIN creado: ${email}`);
  }
};
