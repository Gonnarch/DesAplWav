const Role = require('./Role');
const User = require('./User');
const Category = require('./Category');
const Product = require('./Product');

// Relaciones
Role.hasMany(User, { foreignKey: 'roleId' });
User.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

module.exports = { Role, User, Category, Product };
