const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const PRODUCT_POPULATE_FIELDS = 'title price stock image images';
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(String(id));

const extractProductId = (productField) => {
  if (!productField) return '';
  if (typeof productField === 'object') return String(productField._id || productField.id || '');
  return String(productField);
};

exports.getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      'items.product',
      PRODUCT_POPULATE_FIELDS
    );
    res.json(cart || { user: req.user._id, items: [] });
  } catch (err) {
    next(err);
  }
};

exports.addItemToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId || !isValidObjectId(productId)) {
      return res.status(400).json({ message: 'Valid productId is required' });
    }
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Quantity must be a positive integer' });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

    const existingItem = cart.items.find(
      (item) => extractProductId(item.product) === String(productId)
    );
    const requestedTotalQty = existingItem ? existingItem.quantity + qty : qty;

    if (requestedTotalQty > product.stock) {
      return res.status(400).json({
        message: `Insufficient stock for "${product.title}". Available: ${product.stock}`,
      });
    }

    if (existingItem) existingItem.quantity = requestedTotalQty;
    else cart.items.push({ product: productId, quantity: qty });

    await cart.save();
    await cart.populate('items.product', PRODUCT_POPULATE_FIELDS);
    res.status(201).json(cart);
  } catch (err) {
    next(err);
  }
};

exports.updateCartItemQuantity = async (req, res, next) => {
  try {
    const qty = Number(req.body.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Quantity must be a positive integer' });
    }
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const targetId = String(req.params.id);
    const targetItem = cart.items.find(
      (item) => String(item._id) === targetId || extractProductId(item.product) === targetId
    );
    if (!targetItem) return res.status(404).json({ message: 'Item not found in cart' });

    const productId = extractProductId(targetItem.product);
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (qty > product.stock) {
      return res.status(400).json({
        message: `Insufficient stock for "${product.title}". Available: ${product.stock}`,
      });
    }

    targetItem.quantity = qty;
    await cart.save();
    await cart.populate('items.product', PRODUCT_POPULATE_FIELDS);
    res.json(cart);
  } catch (err) {
    next(err);
  }
};

exports.removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const targetId = String(req.params.id);
    const initialLength = cart.items.length;
    cart.items = cart.items.filter(
      (item) => String(item._id) !== targetId && extractProductId(item.product) !== targetId
    );
    if (cart.items.length === initialLength) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    await cart.save();
    await cart.populate('items.product', PRODUCT_POPULATE_FIELDS);
    res.json(cart);
  } catch (err) {
    next(err);
  }
};
