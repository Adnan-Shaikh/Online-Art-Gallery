const express = require('express');
const router = express.Router();
const multer = require('multer');
const Art = require('../models/Art');
const path = require('path');

// Configure multer storage (store images in 'uploads' folder)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// GET all arts
router.get('/', async (req, res) => {
  try {
    const arts = await Art.find().sort({ createdAt: -1 });
    res.json(arts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST new art (image + description)
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { title, description, theme } = req.body;
    if (!req.file) {
      return res.status(400).json({ message: 'Image file is required' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    const newArt = new Art({
      title,
      description,
      theme,
      imageUrl,
    });
    const savedArt = await newArt.save();

    res.status(201).json(savedArt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const fs = require('fs');

// DELETE all artworks and their images
router.delete('/all', async (req, res) => {
  try {
    const arts = await Art.find();
    // Delete each image file from uploads
    arts.forEach(art => {
      const filePath = 'uploads/' + art.imageUrl.split('/uploads/')[1];
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });
    // Remove all records from DB
    await Art.deleteMany({});
    res.json({ message: 'All artworks and image files deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
