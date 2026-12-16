const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');

// GET /api/products (public)
exports.getProducts = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.seller) {
      filter.seller = req.query.seller;
    }

    if (req.query.search) {
      filter.title = { $regex: req.query.search.trim(), $options: 'i' };
    }

    const products = await Product.find(filter)
      .populate('category', 'name description')
      .populate('seller', 'name email role')
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id (public)
exports.getProductById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const product = await Product.findById(req.params.id)
      .populate('category', 'name description')
      .populate('seller', 'name email role');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (err) {
    next(err);
  }
};

// POST /api/products (seller / admin)
exports.createProduct = async (req, res, next) => {
  try {
    if (Array.isArray(req.body)) {
      if (req.body.length === 0) {
        return res.status(400).json({ message: 'Products array cannot be empty' });
      }

      const categoryIds = [...new Set(req.body.map((item) => item.category).filter(Boolean))];
      const existingCategories = await Category.find({ _id: { $in: categoryIds } });
      const validCategorySet = new Set(existingCategories.map((c) => c._id.toString()));

      for (const item of req.body) {
        if (!item.category || !validCategorySet.has(item.category.toString())) {
          return res.status(400).json({
            message: `Invalid category ID for product: ${item.title || 'unknown'}`,
          });
        }
      }

      const productsPayload = req.body.map((item) => ({
        title: item.title,
        description: item.description || '',
        price: Number(item.price),
        stock: Number(item.stock ?? 0),
        image: item.image || '',
        category: item.category,
        seller: req.user._id,
      }));

      const createdProducts = await Product.insertMany(productsPayload);
      return res.status(201).json(createdProducts);
    }

    const { title, description, price, stock, image, category } = req.body;

    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({ message: 'Valid category is required' });
    }

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : image || '';

    const product = await Product.create({
      title,
      description: description || '',
      price: Number(price),
      stock: Number(stock ?? 0),
      image: imagePath,
      category,
      seller: req.user._id,
    });

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/products/:id (seller owner / admin)
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const isOwner = product.seller.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    const allowedFields = ['title', 'description', 'price', 'stock', 'image', 'category'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
    }

    if (req.body.category) {
      const categoryExists = await Category.findById(req.body.category);
      if (!categoryExists) {
        return res.status(404).json({ message: 'Category not found' });
      }
    }

    const updated = await product.save();
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id (seller owner / admin)
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const isOwner = product.seller.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this product' });
    }

    await product.deleteOne();
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
  }
};
