const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');

const buildSession = (user) => {
  const payload = {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    role: user.role.nombre
  };
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });
  return { token, user: payload };
};

exports.register = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, email y contraseña son obligatorios',
        data: null
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 6 caracteres',
        data: null
      });
    }

    const exists = await User.findOne({ where: { email } });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'El email ya está registrado',
        data: null
      });
    }

    // Todo usuario registrado desde la web es CUSTOMER
    const role = await Role.findOne({ where: { nombre: 'CUSTOMER' } });
    const hash = await bcrypt.hash(password, 10);
    const created = await User.create({ nombre, email, password: hash, roleId: role.id });
    const user = await User.findByPk(created.id, { include: { model: Role, as: 'role' } });

    res.status(201).json({
      success: true,
      message: 'Usuario registrado correctamente',
      data: buildSession(user)
    });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    res.status(400).json({
      success: false,
      message: error.name === 'SequelizeValidationError' ? 'Datos inválidos' : 'Error al registrar usuario',
      data: null
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.scope('withPassword').findOne({
      where: { email },
      include: { model: Role, as: 'role' }
    });

    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales incorrectas',
        data: null
      });
    }

    res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      data: buildSession(user)
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión',
      data: null
    });
  }
};

exports.me = async (req, res) => {
  res.json({
    success: true,
    message: 'Usuario autenticado',
    data: req.user
  });
};
