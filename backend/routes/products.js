const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// Lấy toàn bộ sản phẩm
router.get('/', async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

// ✅ Lấy chi tiết sản phẩm theo ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
    }
    res.json(product);
  } catch (err) {
    console.error('❌ Lỗi khi lấy chi tiết sản phẩm:', err);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// ✅ Tạo sản phẩm mới
router.post('/', async (req, res) => {
  try {
    const { name, type, price, brand, stock, releaseDate, description, images } = req.body;

    if (!name || !type || price == null) {
      return res.status(400).json({ error: 'Thiếu trường bắt buộc: name/type/price' });
    }

    const product = new Product({
      name,
      type,
      price,
      brand,
      stock,
      releaseDate: releaseDate ? new Date(releaseDate) : undefined,
      description,
      images: Array.isArray(images) ? images : [],
    });

    const saved = await product.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('❌ Lỗi khi tạo sản phẩm:', err);
    res.status(400).json({ error: 'Không thể tạo sản phẩm' });
  }
});

// ✅ Cập nhật sản phẩm
router.put('/:id', async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
    res.json(updated);
  } catch (err) {
    console.error('❌ Lỗi khi cập nhật sản phẩm:', err);
    res.status(400).json({ error: 'Không thể cập nhật sản phẩm' });
  }
});

// ✅ Xóa sản phẩm
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
    res.json({ message: 'Đã xóa sản phẩm' });
  } catch (err) {
    console.error('❌ Lỗi khi xóa sản phẩm:', err);
    res.status(500).json({ error: 'Không thể xóa sản phẩm' });
  }
});

module.exports = router;
