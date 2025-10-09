require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const morgan = require('morgan');

const useMongo = process.env.USE_MONGO === 'true';
let BookingModel = null;

if (useMongo) {
  const mongoose = require('mongoose');
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/salateen';
  mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  }).then(() => console.log('✅ MongoDB connected'))
    .catch(err => console.error('Mongo connection error:', err));

  const bookingSchema = new mongoose.Schema({
    name: String,
    email: String,
    date: Date,
    guests: Number,
    message: String,
    createdAt: { type: Date, default: Date.now }
  });

  BookingModel = mongoose.model('Booking', bookingSchema);
}

const app = express();
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(morgan('dev'));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20
});
app.use(limiter);

const DATA_FILE = path.join(__dirname, 'bookings.json');
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify([]));

app.get('/ping', (req, res) => res.json({ ok: true, ts: Date.now() }));

app.post('/api/bookings',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name too short'),
    body('email').isEmail().withMessage('Invalid email'),
    body('date').isISO8601().withMessage('Invalid date'),
    body('guests').optional().isInt({ min: 1 }).withMessage('Guests must be positive integer'),
    body('message').optional().trim().escape()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ ok: false, errors: errors.array() });

    const { name, email, date, guests = null, message = '' } = req.body;
    const booking = { name, email, date: new Date(date), guests: guests ? Number(guests) : null, message, createdAt: new Date() };

    try {
      if (useMongo && BookingModel) {
        const doc = new BookingModel(booking);
        await doc.save();
      } else {
        const raw = fs.readFileSync(DATA_FILE, 'utf8');
        const arr = JSON.parse(raw || '[]');
        arr.push(booking);
        fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2));
      }
      return res.json({ ok: true, booking });
    } catch (err) {
      console.error('Save booking error:', err);
      return res.status(500).json({ ok: false, error: 'Server error' });
    }
  });

if (process.env.SERVE_STATIC === 'true') {
  const STATIC_DIR = path.join(__dirname, 'public');
  app.use(express.static(STATIC_DIR));
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
