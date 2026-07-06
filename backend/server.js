const express = require("express");
const cors = require("cors");
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();

app.use(cors());
app.use(express.json());

// Ensure uploads directory exists (repository root /uploads)
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage: store files in uploads with a timestamped filename
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '';
    const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
});


app.get("/", (req, res) => {
  res.send("Medi-Vault Backend Running");
});

// POST /api/documents - upload a single file in field `file`
app.post('/api/documents', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: 'No file uploaded' });

  const f = req.file;
  res.json({
    success: true,
    file: {
      originalName: f.originalname,
      filename: f.filename,
      path: `/uploads/${f.filename}`,
      size: f.size,
      mimeType: f.mimetype,
    },
  });
});

// GET /api/documents - list uploaded filenames
app.get('/api/documents', (req, res) => {
  fs.readdir(uploadsDir, (err, files) => {
    if (err) return res.status(500).json({ success: false, error: 'Failed to read uploads' });
    const list = files.map((fn) => ({ filename: fn, path: `/uploads/${fn}` }));
    res.json({ success: true, files: list });
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});