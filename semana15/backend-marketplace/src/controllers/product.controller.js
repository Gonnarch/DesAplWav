const { Op } = require('sequelize');
const { Product, Category } = require('../models');

const includeCategory = { model: Category, as: 'category', attributes: ['id', 'nombre'] };

exports.getAllProducts = async (req, res) => {
  try {
    const { categoryId, search } = req.query;
    const where = {};

    if (categoryId) where.categoryId = categoryId;
    if (search) where.nombre = { [Op.like]: `%${search}%` };

    const products = await Product.findAll({
      where,
      include: includeCategory,
      order: [['id', 'ASC']]
    });

    res.json({
      success: true,
      message: 'Productos obtenidos correctamente',
      data: products
    });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener productos',
      data: null
    });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, { include: includeCategory });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
        data: null
      });
    }

    res.json({
      success: true,
      message: 'Producto obtenido correctamente',
      data: product
    });
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener producto',
      data: null
    });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { nombre, precio, descripcion, imageUrl, categoryId } = req.body;
    const created = await Product.create({
      nombre,
      precio,
      descripcion,
      imageUrl: imageUrl || null,
      categoryId: categoryId || null
    });
    const product = await Product.findByPk(created.id, { include: includeCategory });

    res.status(201).json({
      success: true,
      message: 'Producto creado correctamente',
      data: product
    });
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(400).json({
      success: false,
      message: 'Error al crear producto',
      data: null
    });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
        data: null
      });
    }

    const { nombre, precio, descripcion, imageUrl, categoryId } = req.body;
    await product.update({
      nombre,
      precio,
      descripcion,
      imageUrl: imageUrl || null,
      categoryId: categoryId || null
    });
    await product.reload({ include: includeCategory });

    res.json({
      success: true,
      message: 'Producto actualizado correctamente',
      data: product
    });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(400).json({
      success: false,
      message: 'Error al actualizar producto',
      data: null
    });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado',
        data: null
      });
    }

    await product.destroy();

    res.json({
      success: true,
      message: 'Producto eliminado correctamente',
      data: null
    });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar producto',
      data: null
    });
  }
};
