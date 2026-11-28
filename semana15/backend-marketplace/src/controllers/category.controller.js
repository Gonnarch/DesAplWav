const { Category, Product } = require('../models');
const sequelize = require('../config/database');

exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      attributes: [
        'id',
        'nombre',
        [sequelize.fn('COUNT', sequelize.col('products.id')), 'totalProductos']
      ],
      include: { model: Product, as: 'products', attributes: [] },
      group: ['Category.id'],
      order: [['nombre', 'ASC']]
    });

    res.json({
      success: true,
      message: 'Categorías obtenidas correctamente',
      data: categories
    });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener categorías',
      data: null
    });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const category = await Category.create({ nombre: req.body.nombre });
    res.status(201).json({
      success: true,
      message: 'Categoría creada correctamente',
      data: category
    });
  } catch (error) {
    console.error('Error al crear categoría:', error);
    res.status(400).json({
      success: false,
      message: 'Error al crear categoría',
      data: null
    });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Categoría no encontrada',
        data: null
      });
    }

    // Los productos de esta categoría quedan sin categoría
    await Product.update({ categoryId: null }, { where: { categoryId: category.id } });
    await category.destroy();

    res.json({
      success: true,
      message: 'Categoría eliminada correctamente',
      data: null
    });
  } catch (error) {
    console.error('Error al eliminar categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar categoría',
      data: null
    });
  }
};
