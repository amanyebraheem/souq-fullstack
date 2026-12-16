const express = require('express');
const router = express.Router();
const {
  getCart,
  addItemToCart,
  updateCartItemQuantity,
  removeCartItem,
} = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getCart);
router.post('/items', protect, addItemToCart);
router.patch('/items/:id', protect, updateCartItemQuantity);
router.delete('/items/:id', protect, removeCartItem);

module.exports = router;
