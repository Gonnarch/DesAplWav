// Carga categorías, productos (con imagen y categoría) y un usuario CUSTOMER de prueba.
// Se puede ejecutar varias veces: actualiza lo que ya existe y crea lo que falta.
const bcrypt = require('bcryptjs');
const sequelize = require('./config/database');
const bootstrap = require('./config/bootstrap');
const { Category, Product, Role, User } = require('./models');

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;

const categorias = ['Computadoras', 'Periféricos', 'Audio', 'Almacenamiento', 'Wearables', 'Smartphones'];

const productos = [
  { nombre: 'Laptop Lenovo IdeaPad 3', precio: 2199.00, descripcion: 'Laptop 15.6" Ryzen 5, 8GB RAM, 512GB SSD', categoria: 'Computadoras', imageUrl: img('photo-1496181133206-80ce9b88a853') },
  { nombre: 'Mouse Logitech G203', precio: 89.90, descripcion: 'Mouse gamer RGB de 8000 DPI', categoria: 'Periféricos', imageUrl: img('photo-1527864550417-7fd91fc51a46') },
  { nombre: 'Teclado Redragon Kumara', precio: 159.90, descripcion: 'Teclado mecánico TKL switches rojos', categoria: 'Periféricos', imageUrl: img('photo-1587829741301-dc798b83add3') },
  { nombre: 'Monitor LG 24" IPS', precio: 549.00, descripcion: 'Monitor Full HD 75Hz con FreeSync', categoria: 'Computadoras', imageUrl: img('photo-1527443224154-c4a3942d3acf') },
  { nombre: 'Audífonos Sony WH-CH520', precio: 199.00, descripcion: 'Audífonos inalámbricos Bluetooth, 50h de batería', categoria: 'Audio', imageUrl: img('photo-1505740420928-5e560c06d30e') },
  { nombre: 'Disco SSD Kingston 1TB', precio: 249.90, descripcion: 'SSD NVMe M.2 PCIe 4.0', categoria: 'Almacenamiento', imageUrl: img('photo-1597872200969-2b65d56bd16b') },
  { nombre: 'Smartwatch Xiaomi Mi Band 8', precio: 179.90, descripcion: 'Pulsera inteligente con monitoreo de salud', categoria: 'Wearables', imageUrl: img('photo-1523275335684-37898b6baf30') },
  { nombre: 'Webcam Logitech C920', precio: 299.00, descripcion: 'Cámara web Full HD 1080p con micrófono', categoria: 'Periféricos', imageUrl: img('photo-1750975314977-374f2290db53') },
  { nombre: 'Smartphone Samsung Galaxy A55', precio: 1499.00, descripcion: 'Pantalla AMOLED 6.6", 256GB, cámara de 50MP', categoria: 'Smartphones', imageUrl: img('photo-1511707171634-5f897ff02aa9') },
  { nombre: 'Parlante JBL Flip 6', precio: 459.00, descripcion: 'Parlante Bluetooth portátil resistente al agua IP67', categoria: 'Audio', imageUrl: img('photo-1608043152269-423dbba4e7e1') },
  { nombre: 'Tablet Samsung Galaxy Tab S9 FE', precio: 1699.00, descripcion: 'Tablet 10.9" con S Pen incluido', categoria: 'Smartphones', imageUrl: img('photo-1544244015-0df4b3ffc6b0') },
  { nombre: 'Memoria USB SanDisk 128GB', precio: 49.90, descripcion: 'USB 3.2 de alta velocidad, hasta 400MB/s', categoria: 'Almacenamiento', imageUrl: img('photo-1618410320928-25228d811631') }
];

(async () => {
  try {
    await sequelize.sync({ alter: true });
    await bootstrap();

    const map = {};
    for (const nombre of categorias) {
      const [cat] = await Category.findOrCreate({ where: { nombre } });
      map[nombre] = cat.id;
    }

    let creados = 0;
    let actualizados = 0;
    for (const { categoria, ...data } of productos) {
      const values = { ...data, categoryId: map[categoria] };
      // Coincide también con nombres editados en la parte guiada (p. ej. "... Pro")
      const existing = await Product.findOne({ where: { nombre: data.nombre } });
      if (existing) {
        await existing.update(values);
        actualizados++;
      } else {
        await Product.create(values);
        creados++;
      }
    }

    // Asigna categoría e imagen a productos creados en la parte guiada que no estén en la lista
    const extras = {
      'Smartwatch Xiaomi Mi Band 8 Pro': { categoria: 'Wearables', imageUrl: img('photo-1579586337278-3befd40fd17a') },
      'Smartwatch Xiaomi Mi Band 9': { categoria: 'Wearables', imageUrl: img('photo-1575311373937-040b8e1fd5b6') }
    };
    for (const [nombre, { categoria, imageUrl }] of Object.entries(extras)) {
      await Product.update({ categoryId: map[categoria], imageUrl }, { where: { nombre } });
    }

    // Usuario CUSTOMER de prueba
    const customer = await Role.findOne({ where: { nombre: 'CUSTOMER' } });
    const email = 'cliente@marketplace.com';
    if (!(await User.findOne({ where: { email } }))) {
      await User.create({
        nombre: 'Cliente Demo',
        email,
        password: await bcrypt.hash('Cliente123*', 10),
        roleId: customer.id
      });
    }

    console.log(`Categorías: ${categorias.length} | Productos creados: ${creados}, actualizados: ${actualizados}`);
  } catch (error) {
    console.error('Error al insertar datos:', error);
  } finally {
    await sequelize.close();
  }
})();
