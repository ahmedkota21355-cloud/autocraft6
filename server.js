const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { 
  db, 
  dbRun, 
  dbGet, 
  dbAll, 
  initDatabase 
} = require('./database');
const { 
  authenticateToken, 
  requireAdmin, 
  JWT_SECRET 
} = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Standard Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve Static Frontend Assets
app.use(express.static(path.join(__dirname, 'public')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// ==========================================
// 1. AUTHENTICATION ENDPOINTS
// ==========================================

// POST /api/auth/register - Register customer and vehicle
app.post('/api/auth/register', async (req, res) => {
  const { name, phone, email, password, brand, model, year, license_plate } = req.body;

  // Basic validation
  if (!name || !phone || !email || !password || !brand || !model || !year || !license_plate) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  try {
    // Check if user already exists
    const userExists = await dbGet('SELECT id FROM users WHERE email = ?', [email]);
    if (userExists) {
      return res.status(400).json({ error: 'Email is already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Run in database transaction or serialize to ensure user and car are saved together
    db.serialize(async () => {
      db.run('BEGIN TRANSACTION');

      db.run(
        'INSERT INTO users (name, phone, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        [name, phone, email, hashedPassword, 'customer'],
        function (err) {
          if (err) {
            db.run('ROLLBACK');
            return res.status(500).json({ error: 'Failed to create user.' });
          }

          const userId = this.lastID;

          db.run(
            'INSERT INTO cars (user_id, brand, model, year, license_plate) VALUES (?, ?, ?, ?, ?)',
            [userId, brand, model, parseInt(year), license_plate],
            function (err) {
              if (err) {
                db.run('ROLLBACK');
                return res.status(500).json({ error: 'Failed to create vehicle details.' });
              }

              db.run('COMMIT');

              // Generate JWT
              const token = jwt.sign({ id: userId, email, role: 'customer', name }, JWT_SECRET, { expiresIn: '7d' });

              // Set JWT in HTTP-Only Cookie
              res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
              });

              return res.status(201).json({
                message: 'Registration successful',
                user: { id: userId, name, email, role: 'customer' }
              });
            }
          );
        }
      );
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

// POST /api/auth/login - User/Admin Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    // Sign JWT
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    // Set JWT in HTTP-Only Cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// GET /api/auth/me - Get current user profile and car details
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await dbGet('SELECT id, name, phone, email, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    let car = null;
    if (user.role === 'customer') {
      car = await dbGet('SELECT id, brand, model, year, license_plate FROM cars WHERE user_id = ?', [user.id]);
    }

    res.json({ user, car });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching user context.' });
  }
});

// PUT /api/auth/profile - Update profile details and car details
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  const { name, phone, email, brand, model, year, license_plate } = req.body;

  if (!name || !phone || !email) {
    return res.status(400).json({ error: 'Name, phone, and email are required.' });
  }

  try {
    // Check if email is already taken by another user
    const emailCheck = await dbGet('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.user.id]);
    if (emailCheck) {
      return res.status(400).json({ error: 'Email is already in use.' });
    }

    db.serialize(async () => {
      db.run('BEGIN TRANSACTION');

      db.run(
        'UPDATE users SET name = ?, phone = ?, email = ? WHERE id = ?',
        [name, phone, email, req.user.id],
        async function (err) {
          if (err) {
            db.run('ROLLBACK');
            return res.status(500).json({ error: 'Failed to update profile.' });
          }

          if (req.user.role === 'customer' && brand && model && year && license_plate) {
            db.run(
              'UPDATE cars SET brand = ?, model = ?, year = ?, license_plate = ? WHERE user_id = ?',
              [brand, model, parseInt(year), license_plate, req.user.id],
              function (err) {
                if (err) {
                  db.run('ROLLBACK');
                  return res.status(500).json({ error: 'Failed to update vehicle details.' });
                }
                db.run('COMMIT');
                return res.json({ message: 'Profile and vehicle updated successfully.' });
              }
            );
          } else {
            db.run('COMMIT');
            return res.json({ message: 'Profile updated successfully.' });
          }
        }
      );
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating profile.' });
  }
});

// POST /api/auth/logout - Clear authorization cookie
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully.' });
});

// ==========================================
// 2. SERVICE MANAGEMENT
// ==========================================

// GET /api/services - Retrieve all services
app.get('/api/services', async (req, res) => {
  try {
    const services = await dbAll('SELECT * FROM services ORDER BY price ASC');
    res.json(services);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching services.' });
  }
});

// ==========================================
// 3. APPOINTMENTS & CALENDAR BOOKING
// ==========================================

// GET /api/appointments/slots - Get available slots for a specific date
app.get('/api/appointments/slots', async (req, res) => {
  const { date } = req.query; // Expects YYYY-MM-DD
  if (!date) {
    return res.status(400).json({ error: 'Date parameter is required.' });
  }

  try {
    const slots = await dbAll(
      'SELECT id, slot_date, slot_time, is_available FROM time_slots WHERE slot_date = ? AND is_available = 1 ORDER BY slot_time ASC',
      [date]
    );
    res.json(slots);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching available slots.' });
  }
});

// GET /api/appointments/my-appointments - List customer's own appointment history
app.get('/api/appointments/my-appointments', authenticateToken, async (req, res) => {
  try {
    const appointments = await dbAll(`
      SELECT 
        a.id, 
        a.appointment_date, 
        a.appointment_time, 
        a.notes, 
        a.status,
        s.name_en as service_name_en, 
        s.name_ar as service_name_ar, 
        s.price as service_price,
        c.brand as car_brand, 
        c.model as car_model, 
        c.license_plate as car_plate
      FROM appointments a
      JOIN services s ON a.service_id = s.id
      JOIN cars c ON a.car_id = c.id
      WHERE a.user_id = ?
      ORDER BY a.appointment_date DESC, a.appointment_time DESC
    `, [req.user.id]);
    res.json(appointments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching appointments.' });
  }
});

// POST /api/appointments/book - Book an appointment
app.post('/api/appointments/book', authenticateToken, async (req, res) => {
  const { service_id, slot_id, notes } = req.body;

  if (!service_id || !slot_id) {
    return res.status(400).json({ error: 'Service ID and Slot ID are required.' });
  }

  try {
    // 1. Get client's car ID
    const car = await dbGet('SELECT id FROM cars WHERE user_id = ?', [req.user.id]);
    if (!car) {
      return res.status(400).json({ error: 'Please register vehicle details before booking.' });
    }

    // 2. Fetch slot details
    const slot = await dbGet('SELECT * FROM time_slots WHERE id = ?', [slot_id]);
    if (!slot) {
      return res.status(404).json({ error: 'Selected time slot does not exist.' });
    }

    if (slot.is_available === 0) {
      return res.status(409).json({ error: 'This time slot has already been booked. Please choose another slot.' });
    }

    // 3. Perform atomic reservation inside a transaction to prevent double booking
    db.serialize(async () => {
      db.run('BEGIN TRANSACTION');

      // Attempt to set slot unavailable only if it is currently available (ensures concurrency safety)
      db.run(
        'UPDATE time_slots SET is_available = 0 WHERE id = ? AND is_available = 1',
        [slot_id],
        function (err) {
          if (err || this.changes === 0) {
            db.run('ROLLBACK');
            return res.status(409).json({ error: 'Time slot became unavailable. Please select another slot.' });
          }

          // Insert appointment details
          db.run(
            `INSERT INTO appointments (user_id, car_id, service_id, slot_id, appointment_date, appointment_time, notes, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [req.user.id, car.id, service_id, slot_id, slot.slot_date, slot.slot_time, notes || ''],
            function (err) {
              if (err) {
                db.run('ROLLBACK');
                return res.status(500).json({ error: 'Failed to book the appointment.' });
              }

              db.run('COMMIT');
              return res.status(201).json({
                message: 'Appointment booked successfully. Confirmation details sent!',
                appointmentId: this.lastID,
                date: slot.slot_date,
                time: slot.slot_time
              });
            }
          );
        }
      );
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error booking appointment.' });
  }
});

// ==========================================
// 4. REVIEWS & RATINGS SYSTEM
// ==========================================

// GET /api/reviews - Fetch recent customer feedback
app.get('/api/reviews', async (req, res) => {
  try {
    const reviews = await dbAll(`
      SELECT r.id, r.rating, r.comment, r.created_at, u.name as user_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      ORDER BY r.created_at DESC LIMIT 10
    `);
    res.json(reviews);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching reviews.' });
  }
});

// POST /api/reviews - Add customer feedback
app.post('/api/reviews', authenticateToken, async (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
  }

  try {
    await dbRun(
      'INSERT INTO reviews (user_id, rating, comment) VALUES (?, ?, ?)',
      [req.user.id, parseInt(rating), comment || '']
    );
    res.status(201).json({ message: 'Thank you for your rating and review!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error submitting review.' });
  }
});

// ==========================================
// 5. ADMINISTRATIVE DASHBOARD ENDPOINTS
// ==========================================

// GET /api/admin/appointments - Search and filter bookings
app.get('/api/admin/appointments', requireAdmin, async (req, res) => {
  const { search, status, date } = req.query;

  let query = `
    SELECT 
      a.id, a.appointment_date, a.appointment_time, a.notes, a.status, a.created_at,
      u.name as customer_name, u.email as customer_email, u.phone as customer_phone,
      c.brand as car_brand, c.model as car_model, c.year as car_year, c.license_plate as car_plate,
      s.name_en as service_name_en, s.name_ar as service_name_ar, s.price as service_price
    FROM appointments a
    JOIN users u ON a.user_id = u.id
    JOIN cars c ON a.car_id = c.id
    JOIN services s ON a.service_id = s.id
    WHERE 1=1
  `;
  const params = [];

  if (status) {
    query += ' AND a.status = ?';
    params.push(status);
  }

  if (date) {
    query += ' AND a.appointment_date = ?';
    params.push(date);
  }

  if (search) {
    query += ' AND (u.name LIKE ? OR u.phone LIKE ? OR u.email LIKE ? OR c.license_plate LIKE ?)';
    const searchParam = `%${search}%`;
    params.push(searchParam, searchParam, searchParam, searchParam);
  }

  query += ' ORDER BY a.appointment_date DESC, a.appointment_time DESC';

  try {
    const bookings = await dbAll(query, params);
    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error loading appointments.' });
  }
});

// PUT /api/admin/appointments/:id/status - Accept, Reject, or Reschedule bookings
app.put('/api/admin/appointments/:id/status', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status, new_date, new_time, slot_id } = req.body; // reschedule details

  if (!status) {
    return res.status(400).json({ error: 'Status parameter is required.' });
  }

  try {
    const appointment = await dbGet('SELECT * FROM appointments WHERE id = ?', [id]);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    if (status === 'rescheduled') {
      if (!new_date || !new_time || !slot_id) {
        return res.status(400).json({ error: 'Rescheduling requires new date, time, and slot ID.' });
      }

      // Check slot availability
      const targetSlot = await dbGet('SELECT * FROM time_slots WHERE id = ?', [slot_id]);
      if (!targetSlot || targetSlot.is_available === 0) {
        return res.status(409).json({ error: 'Target time slot is unavailable.' });
      }

      db.serialize(async () => {
        db.run('BEGIN TRANSACTION');

        // Free previous slot
        db.run('UPDATE time_slots SET is_available = 1 WHERE id = ?', [appointment.slot_id]);

        // Occupy new slot
        db.run(
          'UPDATE time_slots SET is_available = 0 WHERE id = ? AND is_available = 1',
          [slot_id],
          function (err) {
            if (err || this.changes === 0) {
              db.run('ROLLBACK');
              return res.status(409).json({ error: 'Target time slot became unavailable.' });
            }

            // Update appointment
            db.run(
              `UPDATE appointments 
               SET status = 'rescheduled', appointment_date = ?, appointment_time = ?, slot_id = ? 
               WHERE id = ?`,
              [new_date, new_time, slot_id, id],
              function (err) {
                if (err) {
                  db.run('ROLLBACK');
                  return res.status(500).json({ error: 'Failed to reschedule appointment.' });
                }

                db.run('COMMIT');
                return res.json({ message: 'Appointment successfully rescheduled.' });
              }
            );
          }
        );
      });
    } else {
      // Normal Accept / Reject state transition
      db.serialize(async () => {
        db.run('BEGIN TRANSACTION');

        db.run(
          'UPDATE appointments SET status = ? WHERE id = ?',
          [status, id],
          async function (err) {
            if (err) {
              db.run('ROLLBACK');
              return res.status(500).json({ error: 'Failed to update appointment status.' });
            }

            // If rejected or cancelled, free the slot
            if (status === 'rejected' || status === 'cancelled') {
              db.run('UPDATE time_slots SET is_available = 1 WHERE id = ?', [appointment.slot_id]);
            } else if (status === 'accepted') {
              // Ensure slot remains locked
              db.run('UPDATE time_slots SET is_available = 0 WHERE id = ?', [appointment.slot_id]);
            }

            db.run('COMMIT');
            return res.json({ message: `Appointment status updated to ${status}.` });
          }
        );
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating appointment.' });
  }
});

// GET /api/admin/reports - Summarize service counts and estimated revenues
app.get('/api/admin/reports', requireAdmin, async (req, res) => {
  try {
    const totalBookings = await dbGet('SELECT count(*) as count FROM appointments');
    const pendingBookings = await dbGet("SELECT count(*) as count FROM appointments WHERE status = 'pending'");
    const acceptedBookings = await dbGet("SELECT count(*) as count FROM appointments WHERE status = 'accepted'");
    
    // Revenue from accepted or completed bookings
    const revenueObj = await dbGet(`
      SELECT SUM(s.price) as total_revenue 
      FROM appointments a
      JOIN services s ON a.service_id = s.id
      WHERE a.status IN ('accepted', 'rescheduled')
    `);

    // Grouping appointments by Service type
    const serviceDistribution = await dbAll(`
      SELECT s.name_en, s.name_ar, COUNT(a.id) as count
      FROM appointments a
      JOIN services s ON a.service_id = s.id
      GROUP BY s.id
      ORDER BY count DESC
    `);

    // Grouping appointments by Date (Daily reports)
    const dailyTrend = await dbAll(`
      SELECT appointment_date as date, COUNT(id) as count
      FROM appointments
      GROUP BY appointment_date
      ORDER BY date ASC LIMIT 30
    `);

    res.json({
      summary: {
        total: totalBookings.count,
        pending: pendingBookings.count,
        accepted: acceptedBookings.count,
        revenue: revenueObj.total_revenue || 0
      },
      services: serviceDistribution,
      dailyTrend
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error compiling reports.' });
  }
});

// GET /api/admin/slots - Fetch all time slots (including occupied ones)
app.get('/api/admin/slots', requireAdmin, async (req, res) => {
  try {
    const slots = await dbAll('SELECT * FROM time_slots ORDER BY slot_date DESC, slot_time ASC LIMIT 200');
    res.json(slots);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error loading slots.' });
  }
});

// POST /api/admin/slots - Add a new available slot
app.post('/api/admin/slots', requireAdmin, async (req, res) => {
  const { date, time } = req.body;

  if (!date || !time) {
    return res.status(400).json({ error: 'Date and time are required.' });
  }

  try {
    const result = await dbRun(
      'INSERT OR IGNORE INTO time_slots (slot_date, slot_time, is_available) VALUES (?, ?, 1)',
      [date, time]
    );

    if (result.changes === 0) {
      return res.status(409).json({ error: 'This time slot already exists.' });
    }

    res.status(201).json({ message: 'Slot created successfully.', slotId: result.lastID });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating time slot.' });
  }
});

// DELETE /api/admin/slots/:id - Remove a slot
app.delete('/api/admin/slots/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    // Check if the slot is currently booked by a pending/accepted appointment
    const booked = await dbGet("SELECT id FROM appointments WHERE slot_id = ? AND status IN ('pending', 'accepted')", [id]);
    if (booked) {
      return res.status(400).json({ error: 'Cannot delete slot. It has active client bookings.' });
    }

    const result = await dbRun('DELETE FROM time_slots WHERE id = ?', [id]);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Time slot not found.' });
    }

    res.json({ message: 'Slot deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting time slot.' });
  }
});

// GET fallback index.html for Single Page Application client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Express Server
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`AUTO CRAFT premium server listening at http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database. Server shutdown.', err);
});
