const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { verifyToken, requireRole } = require('../middlewares/auth');

router.get('/', categoryController.getAllCategories);
router.post('/', verifyToken, requireRole('ADMIN'), categoryController.createCategory);
router.delete('/:id', verifyToken, requireRole('ADMIN'), categoryController.deleteCategory);

module.exports = router;
