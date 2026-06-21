const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = process.env.DATABASE_PATH || path.resolve(__dirname, 'autocraft.db');
const db = new sqlite3.Database(dbPath);

// Helper function to run DB operations as Promises
const dbRun = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(query, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const dbGet = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

async function initDatabase() {
  console.log('Initializing AUTO CRAFT SQLite Database...');

  // Enable foreign keys
  await dbRun('PRAGMA foreign_keys = ON');

  // Create Users Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'customer',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Cars Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS cars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      brand TEXT NOT NULL,
      model TEXT NOT NULL,
      year INTEGER NOT NULL,
      license_plate TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create Services Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name_en TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      description_en TEXT,
      description_ar TEXT,
      price REAL NOT NULL,
      duration_minutes INTEGER DEFAULT 60,
      icon TEXT
    )
  `);

  // Create Time Slots Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS time_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slot_date TEXT NOT NULL,
      slot_time TEXT NOT NULL,
      is_available INTEGER DEFAULT 1,
      UNIQUE(slot_date, slot_time)
    )
  `);

  // Create Appointments Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      car_id INTEGER NOT NULL,
      service_id INTEGER NOT NULL,
      slot_id INTEGER NOT NULL,
      appointment_date TEXT NOT NULL,
      appointment_time TEXT NOT NULL,
      notes TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
      FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
      FOREIGN KEY (slot_id) REFERENCES time_slots(id) ON DELETE CASCADE
    )
  `);

  // Create Reviews Table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  console.log('Tables created successfully. Seeding data...');

  // 1. Seed Admin & Test Customer
  const adminEmail = 'admin@autocraft.com';
  const existingAdmin = await dbGet('SELECT * FROM users WHERE email = ?', [adminEmail]);
  if (!existingAdmin) {
    const adminHash = await bcrypt.hash('AdminPassword123', 10);
    await dbRun(
      'INSERT INTO users (name, phone, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      ['AUTO CRAFT Administrator', '+966500000000', adminEmail, adminHash, 'admin']
    );
    console.log('Seeded Admin account: admin@autocraft.com / AdminPassword123');
  }

  const customerEmail = 'customer@autocraft.com';
  const existingCustomer = await dbGet('SELECT * FROM users WHERE email = ?', [customerEmail]);
  let customerId;
  if (!existingCustomer) {
    const customerHash = await bcrypt.hash('CustomerPassword123', 10);
    const result = await dbRun(
      'INSERT INTO users (name, phone, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      ['Ahmed Ali', '+966512345678', customerEmail, customerHash, 'customer']
    );
    customerId = result.lastID;
    
    // Add vehicle for customer
    await dbRun(
      'INSERT INTO cars (user_id, brand, model, year, license_plate) VALUES (?, ?, ?, ?, ?)',
      [customerId, 'Toyota', 'Camry', 2022, 'ABC 1234']
    );
    console.log('Seeded Customer account: customer@autocraft.com / CustomerPassword123');
  } else {
    customerId = existingCustomer.id;
  }

  // 2. Seed Services
  const servicesCount = await dbGet('SELECT count(*) as count FROM services');
  if (servicesCount.count === 0) {
    const defaultServices = [
      {
        name_en: 'Oil Change', name_ar: 'تغيير الزيت',
        desc_en: 'Premium synthetic oil change with filter replacement and fluid top-up.',
        desc_ar: 'تغيير زيت تخليقي ممتاز مع استبدال الفلتر وفحص السوائل.',
        price: 79.0, duration: 45, icon: 'droplet'
      },
      {
        name_en: 'Engine Diagnostics & Repair', name_ar: 'فحص وإصلاح المحرك',
        desc_en: 'Full computerized engine scanning, diagnostic reporting, and engine component repairs.',
        desc_ar: 'فحص كامل للكمبيوتر بالمحرك، تقرير تشخيصي، وإصلاح أجزاء المحرك.',
        price: 499.0, duration: 120, icon: 'cpu'
      },
      {
        name_en: 'Brake System Service', name_ar: 'صيانة نظام الفرامل',
        desc_en: 'Brake pad and rotor replacement, fluid flush, and system calibration.',
        desc_ar: 'استبدال قماشات وهوبات الفرامل، غسيل سائل الفرامل، ومعايرة النظام.',
        price: 149.0, duration: 60, icon: 'disc'
      },
      {
        name_en: 'Tire Replacement & Balancing', name_ar: 'استبدال وموازنة الإطارات',
        desc_en: 'Fitting of brand new performance tires, wheel balancing, and alignment checks.',
        desc_ar: 'تركيب إطارات أداء جديدة تماماً، ترصيص وموازنة العجلات.',
        price: 120.0, duration: 45, icon: 'disc'
      },
      {
        name_en: 'Full Car Inspection', name_ar: 'فحص كامل للسيارة',
        desc_en: 'Comprehensive 150-point inspection covering engine, chassis, electronics, and test drive.',
        desc_ar: 'فحص شامل لـ 150 نقطة يغطي المحرك والشاسيه والإلكترونيات وتجربة القيادة.',
        price: 59.0, duration: 30, icon: 'clipboard'
      },
      {
        name_en: 'Electrical System Service', name_ar: 'صيانة النظام الكهربائي',
        desc_en: 'Battery health checks, wiring repairs, alternator replacements, and electronic debugging.',
        desc_ar: 'فحص صحة البطارية، إصلاح الضفائر والأسلاك، استبدال الدينامو وتتبع المشاكل الكهربائية.',
        price: 199.0, duration: 90, icon: 'zap'
      }
    ];

    for (const service of defaultServices) {
      await dbRun(
        'INSERT INTO services (name_en, name_ar, description_en, description_ar, price, duration_minutes, icon) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [service.name_en, service.name_ar, service.desc_en, service.desc_ar, service.price, service.duration, service.icon]
      );
    }
    console.log('Seeded default services.');
  }

  // 3. Seed Time Slots (Generate dates for the next 14 days)
  const slotsCount = await dbGet('SELECT count(*) as count FROM time_slots');
  if (slotsCount.count === 0) {
    const times = ['09:00', '10:30', '13:00', '14:30', '16:00'];
    const now = new Date();
    
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(now.getDate() + i);
      const dateString = date.toISOString().split('T')[0];
      
      // Skip Sundays (assuming weekend rest for the workshop)
      if (date.getDay() === 0) continue;

      for (const time of times) {
        await dbRun(
          'INSERT OR IGNORE INTO time_slots (slot_date, slot_time, is_available) VALUES (?, ?, ?)',
          [dateString, time, 1]
        );
      }
    }
    console.log('Seeded available time slots for the next 14 days.');
  }

  // 4. Seed a Sample Review
  const reviewsCount = await dbGet('SELECT count(*) as count FROM reviews');
  if (reviewsCount.count === 0 && customerId) {
    await dbRun(
      'INSERT INTO reviews (user_id, rating, comment) VALUES (?, ?, ?)',
      [customerId, 5, 'Excellent service! Ahmed and the team diagnosed my engine trouble in an hour and resolved it at a very fair price. Highly recommended.']
    );
    console.log('Seeded sample reviews.');
  }

  console.log('AUTO CRAFT Database seeding complete!');
}

module.exports = {
  db,
  dbRun,
  dbGet,
  dbAll,
  initDatabase
};
