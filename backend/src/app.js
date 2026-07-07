const express = require('express');
  const cors = require('cors');
  const authController = require('./controllers/authController');
  const unitController = require('./controllers/unitController');
  const bookingController = require('./controllers/bookingController');
  const authMiddleware = require('./middleware/authMiddleware');

  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Root Route (Sanity Check)
  app.get('/', (req, res) => {
    res.json({ message: 'API Sistem Booking Samesta Mahata Tanjung Barat Aktif!' });
  });

  // 1. Auth Endpoint
  app.post('/login', authController.login);

  // 2. Unit Endpoint
  app.get('/unit', unitController.getAllUnits);

  // 3. Booking Endpoints
  app.get('/booking', authMiddleware, bookingController.getAllBookings);
  app.post('/booking', bookingController.createBooking);
  app.delete('/booking/:id', authMiddleware, bookingController.deleteBooking);

  // Error Handling Middleware
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Terjadi kesalahan internal pada server' });
  });

  module.exports = app;
