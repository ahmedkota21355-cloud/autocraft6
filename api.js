/**
 * AUTO CRAFT API Client Module
 * Supports dual-mode: 
 * 1. Live Express API mode
 * 2. Standalone client-side Mock Mode (utilizing localStorage)
 */

const API_BASE = '/api';

// Check if we are running in standalone mode (direct file launch) or if server is down
let standaloneMode = window.location.protocol === 'file:';

// State container for simulated database
let mockDB = {
  users: [],
  cars: [],
  services: [],
  timeSlots: [],
  appointments: [],
  reviews: []
};

// Seed Mock Data in localStorage if not exists
function seedMockDatabase() {
  if (localStorage.getItem('AUTOCRAFT_DB')) {
    mockDB = JSON.parse(localStorage.getItem('AUTOCRAFT_DB'));
    return;
  }

  console.log('Seeding client-side simulated database...');

  // 1. Users (password hashes are mock-checked by plaintext or simple check)
  mockDB.users = [
    { id: 1, name: 'AUTO CRAFT Administrator', phone: '+966500000000', email: 'admin@autocraft.com', password: 'AdminPassword123', role: 'admin', created_at: new Date().toISOString() },
    { id: 2, name: 'Ahmed Ali', phone: '+966512345678', email: 'customer@autocraft.com', password: 'CustomerPassword123', role: 'customer', created_at: new Date().toISOString() }
  ];

  // 2. Vehicles
  mockDB.cars = [
    { id: 1, user_id: 2, brand: 'Toyota', model: 'Camry', year: 2022, license_plate: 'ABC 1234' }
  ];

  // 3. Services
  mockDB.services = [
    { id: 1, name_en: 'Oil Change', name_ar: 'تغيير الزيت', description_en: 'Premium synthetic oil change with filter replacement and fluid top-up.', description_ar: 'تغيير زيت تخليقي ممتاز مع استبدال الفلتر وفحص السوائل.', price: 79.0, duration_minutes: 45, icon: 'droplet' },
    { id: 2, name_en: 'Engine Diagnostics & Repair', name_ar: 'فحص وإصلاح المحرك', description_en: 'Full computerized engine scanning, diagnostic reporting, and engine component repairs.', description_ar: 'فحص كامل للكمبيوتر بالمحرك، تقرير تشخيصي، وإصلاح أجزاء المحرك.', price: 499.0, duration_minutes: 120, icon: 'cpu' },
    { id: 3, name_en: 'Brake System Service', name_ar: 'صيانة نظام الفرامل', description_en: 'Brake pad and rotor replacement, fluid flush, and system calibration.', description_ar: 'استبدال قماشات وهوبات الفرامل، غسيل سائل الفرامل، ومعايرة النظام.', price: 149.0, duration_minutes: 60, icon: 'disc' },
    { id: 4, name_en: 'Tire Replacement & Balancing', name_ar: 'استبدال وموازنة الإطارات', description_en: 'Fitting of brand new performance tires, wheel balancing, and alignment checks.', description_ar: 'تركيب إطارات أداء جديدة تماماً، ترصيص وموازنة العجلات.', price: 120.0, duration_minutes: 45, icon: 'disc' },
    { id: 5, name_en: 'Full Car Inspection', name_ar: 'فحص كامل للسيارة', description_en: 'Comprehensive 150-point inspection covering engine, chassis, electronics, and test drive.', description_ar: 'فحص شامل لـ 150 نقطة يغطي المحرك والشاسيه والإلكترونيات وتجربة القيادة.', price: 59.0, duration_minutes: 30, icon: 'clipboard' },
    { id: 6, name_en: 'Electrical System Service', name_ar: 'صيانة النظام الكهربائي', description_en: 'Battery health checks, wiring repairs, alternator replacements, and electronic debugging.', description_ar: 'فحص صحة البطارية، إصلاح الضفائر والأسلاك، استبدال الدينامو وتتبع المشاكل الكهربائية.', price: 199.0, duration_minutes: 90, icon: 'zap' }
  ];

  // 4. Time Slots (Generate next 14 days)
  const times = ['09:00', '10:30', '13:00', '14:30', '16:00'];
  let slotId = 1;
  const now = new Date();

  for (let i = 0; i < 14; i++) {
    const date = new Date();
    date.setDate(now.getDate() + i);
    const dateString = date.toISOString().split('T')[0];
    
    // Skip Sundays
    if (date.getDay() === 0) continue;

    for (const time of times) {
      mockDB.timeSlots.push({
        id: slotId++,
        slot_date: dateString,
        slot_time: time,
        is_available: 1
      });
    }
  }

  // 5. Seed sample appointments (1 completed in past, 1 pending tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(now.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  mockDB.appointments = [
    {
      id: 1,
      user_id: 2,
      car_id: 1,
      service_id: 1,
      slot_id: 1,
      appointment_date: '2026-06-20', // past
      appointment_time: '09:00',
      notes: 'Please check windshield wiper fluids.',
      status: 'accepted',
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      user_id: 2,
      car_id: 1,
      service_id: 3,
      slot_id: 6, // tomorrow's slot
      appointment_date: tomorrowStr,
      appointment_time: '10:30',
      notes: 'Brake pads are squeaking.',
      status: 'pending',
      created_at: new Date().toISOString()
    }
  ];

  // Mark tomorrow's slot as occupied
  const targetSlot = mockDB.timeSlots.find(s => s.slot_date === tomorrowStr && s.slot_time === '10:30');
  if (targetSlot) {
    targetSlot.is_available = 0;
  }

  // 6. Reviews
  mockDB.reviews = [
    { id: 1, user_id: 2, rating: 5, comment: 'Excellent service! Ahmed and the team diagnosed my engine trouble in an hour and resolved it at a very fair price. Highly recommended.', created_at: new Date().toISOString() }
  ];

  saveMockDB();
}

function saveMockDB() {
  localStorage.setItem('AUTOCRAFT_DB', JSON.stringify(mockDB));
}

// Check real server availability on load
async function checkServerHealth() {
  if (standaloneMode) {
    seedMockDatabase();
    return;
  }
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(2000) });
    if (!res.ok) throw new Error('Offline');
    console.log('AUTO CRAFT Live API Server is active.');
  } catch (err) {
    console.warn('API Server unreachable. Fallback to Standalone LocalStorage Database.');
    standaloneMode = true;
    seedMockDatabase();
  }
}

// Simulated latency helper
const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

// Helper for managing simulated sessions
let mockCurrentUser = null;
const SESSION_KEY = 'AUTOCRAFT_SESSION';
if (localStorage.getItem(SESSION_KEY)) {
  mockCurrentUser = JSON.parse(localStorage.getItem(SESSION_KEY));
}

// Export API Client
const API = {
  // Check health and setup database
  init: checkServerHealth,
  
  isStandalone: () => standaloneMode,

  // Auth Operations
  auth: {
    register: async (data) => {
      if (standaloneMode) {
        await delay(500);
        const { name, phone, email, password, brand, model, year, license_plate } = data;
        
        if (mockDB.users.some(u => u.email === email)) {
          throw new Error('Email is already registered.');
        }

        const newUser = {
          id: mockDB.users.length + 1,
          name, phone, email, password, role: 'customer',
          created_at: new Date().toISOString()
        };

        const newCar = {
          id: mockDB.cars.length + 1,
          user_id: newUser.id,
          brand, model, year: parseInt(year), license_plate
        };

        mockDB.users.push(newUser);
        mockDB.cars.push(newCar);
        saveMockDB();

        mockCurrentUser = { id: newUser.id, name, email, role: 'customer' };
        localStorage.setItem(SESSION_KEY, JSON.stringify(mockCurrentUser));
        return { message: 'Registration successful', user: mockCurrentUser };
      } else {
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Registration failed');
        }
        return await res.json();
      }
    },

    login: async (email, password) => {
      if (standaloneMode) {
        await delay(400);
        const user = mockDB.users.find(u => u.email === email && u.password === password);
        if (!user) {
          throw new Error('Invalid email or password.');
        }

        mockCurrentUser = { id: user.id, name: user.name, email: user.email, role: user.role };
        localStorage.setItem(SESSION_KEY, JSON.stringify(mockCurrentUser));
        return { message: 'Login successful', user: mockCurrentUser };
      } else {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Login failed');
        }
        return await res.json();
      }
    },

    me: async () => {
      if (standaloneMode) {
        await delay(200);
        if (!mockCurrentUser) throw new Error('Not logged in');
        
        const user = mockDB.users.find(u => u.id === mockCurrentUser.id);
        let car = null;
        if (user && user.role === 'customer') {
          car = mockDB.cars.find(c => c.user_id === user.id);
        }
        return { user, car };
      } else {
        const res = await fetch(`${API_BASE}/auth/me`);
        if (!res.ok) throw new Error('Unauthorized');
        return await res.json();
      }
    },

    updateProfile: async (data) => {
      if (standaloneMode) {
        await delay(500);
        if (!mockCurrentUser) throw new Error('Not logged in');
        
        const userIdx = mockDB.users.findIndex(u => u.id === mockCurrentUser.id);
        if (userIdx === -1) throw new Error('User not found');

        // Check email duplication
        if (mockDB.users.some((u, idx) => u.email === data.email && idx !== userIdx)) {
          throw new Error('Email is already in use.');
        }

        mockDB.users[userIdx].name = data.name;
        mockDB.users[userIdx].phone = data.phone;
        mockDB.users[userIdx].email = data.email;

        if (mockCurrentUser.role === 'customer') {
          const carIdx = mockDB.cars.findIndex(c => c.user_id === mockCurrentUser.id);
          if (carIdx !== -1) {
            mockDB.cars[carIdx].brand = data.brand;
            mockDB.cars[carIdx].model = data.model;
            mockDB.cars[carIdx].year = parseInt(data.year);
            mockDB.cars[carIdx].license_plate = data.license_plate;
          }
        }

        saveMockDB();
        mockCurrentUser.name = data.name;
        mockCurrentUser.email = data.email;
        localStorage.setItem(SESSION_KEY, JSON.stringify(mockCurrentUser));
        return { message: 'Profile updated successfully' };
      } else {
        const res = await fetch(`${API_BASE}/auth/profile`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Profile update failed');
        }
        return await res.json();
      }
    },

    logout: async () => {
      if (standaloneMode) {
        mockCurrentUser = null;
        localStorage.removeItem(SESSION_KEY);
        return { message: 'Logged out successfully' };
      } else {
        const res = await fetch(`${API_BASE}/auth/logout`, { method: 'POST' });
        return await res.json();
      }
    }
  },

  // Service Operations
  services: {
    list: async () => {
      if (standaloneMode) {
        await delay(100);
        return mockDB.services;
      } else {
        const res = await fetch(`${API_BASE}/services`);
        return await res.json();
      }
    }
  },

  // Customer Appointments
  appointments: {
    getSlots: async (date) => {
      if (standaloneMode) {
        await delay(200);
        return mockDB.timeSlots.filter(s => s.slot_date === date && s.is_available === 1);
      } else {
        const res = await fetch(`${API_BASE}/appointments/slots?date=${date}`);
        return await res.json();
      }
    },

    myHistory: async () => {
      if (standaloneMode) {
        await delay(300);
        if (!mockCurrentUser) throw new Error('Not authenticated');

        const userAppointments = mockDB.appointments.filter(a => a.user_id === mockCurrentUser.id);
        const detailedAppointments = userAppointments.map(app => {
          const service = mockDB.services.find(s => s.id === app.service_id) || {};
          const car = mockDB.cars.find(c => c.id === app.car_id) || {};
          return {
            id: app.id,
            appointment_date: app.appointment_date,
            appointment_time: app.appointment_time,
            notes: app.notes,
            status: app.status,
            service_name_en: service.name_en,
            service_name_ar: service.name_ar,
            service_price: service.price,
            car_brand: car.brand,
            car_model: car.model,
            car_plate: car.license_plate
          };
        });

        // Sort descending by date & time
        return detailedAppointments.sort((a, b) => b.appointment_date.localeCompare(a.appointment_date) || b.appointment_time.localeCompare(a.appointment_time));
      } else {
        const res = await fetch(`${API_BASE}/appointments/my-appointments`);
        if (!res.ok) throw new Error('Unauthorized');
        return await res.json();
      }
    },

    book: async (data) => {
      if (standaloneMode) {
        await delay(500);
        if (!mockCurrentUser) throw new Error('Not authenticated');

        const { service_id, slot_id, notes } = data;
        const car = mockDB.cars.find(c => c.user_id === mockCurrentUser.id);
        if (!car) {
          throw new Error('Please register vehicle details before booking.');
        }

        const slot = mockDB.timeSlots.find(s => s.id === parseInt(slot_id));
        if (!slot) {
          throw new Error('Selected time slot does not exist.');
        }

        if (slot.is_available === 0) {
          throw new Error('This time slot has already been booked. Please choose another slot.');
        }

        // Atomically lock slot and save appointment
        slot.is_available = 0;
        const newApp = {
          id: mockDB.appointments.length + 1,
          user_id: mockCurrentUser.id,
          car_id: car.id,
          service_id: parseInt(service_id),
          slot_id: slot.id,
          appointment_date: slot.slot_date,
          appointment_time: slot.slot_time,
          notes: notes || '',
          status: 'pending',
          created_at: new Date().toISOString()
        };

        mockDB.appointments.push(newApp);
        saveMockDB();

        return {
          message: 'Appointment booked successfully. Confirmation details sent!',
          appointmentId: newApp.id,
          date: slot.slot_date,
          time: slot.slot_time
        };
      } else {
        const res = await fetch(`${API_BASE}/appointments/book`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Booking failed');
        }
        return await res.json();
      }
    }
  },

  // Review Operations
  reviews: {
    list: async () => {
      if (standaloneMode) {
        await delay(100);
        return mockDB.reviews.map(r => {
          const user = mockDB.users.find(u => u.id === r.user_id) || {};
          return {
            id: r.id,
            rating: r.rating,
            comment: r.comment,
            created_at: r.created_at,
            user_name: user.name || 'Anonymous'
          };
        }).sort((a, b) => b.created_at.localeCompare(a.created_at));
      } else {
        const res = await fetch(`${API_BASE}/reviews`);
        return await res.json();
      }
    },

    submit: async (data) => {
      if (standaloneMode) {
        await delay(300);
        if (!mockCurrentUser) throw new Error('Not authenticated');

        const newReview = {
          id: mockDB.reviews.length + 1,
          user_id: mockCurrentUser.id,
          rating: parseInt(data.rating),
          comment: data.comment || '',
          created_at: new Date().toISOString()
        };

        mockDB.reviews.push(newReview);
        saveMockDB();
        return { message: 'Thank you for your rating and review!' };
      } else {
        const res = await fetch(`${API_BASE}/reviews`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to submit review');
        }
        return await res.json();
      }
    }
  },

  // Administrative Control
  admin: {
    getBookings: async (filters = {}) => {
      if (standaloneMode) {
        await delay(400);
        const { search, status, date } = filters;

        let filtered = mockDB.appointments.map(app => {
          const user = mockDB.users.find(u => u.id === app.user_id) || {};
          const car = mockDB.cars.find(c => c.id === app.car_id) || {};
          const service = mockDB.services.find(s => s.id === app.service_id) || {};

          return {
            id: app.id,
            appointment_date: app.appointment_date,
            appointment_time: app.appointment_time,
            notes: app.notes,
            status: app.status,
            created_at: app.created_at,
            customer_name: user.name,
            customer_email: user.email,
            customer_phone: user.phone,
            car_brand: car.brand,
            car_model: car.model,
            car_year: car.year,
            car_plate: car.license_plate,
            service_name_en: service.name_en,
            service_name_ar: service.name_ar,
            service_price: service.price
          };
        });

        if (status) {
          filtered = filtered.filter(a => a.status === status);
        }

        if (date) {
          filtered = filtered.filter(a => a.appointment_date === date);
        }

        if (search) {
          const s = search.toLowerCase();
          filtered = filtered.filter(a => 
            (a.customer_name && a.customer_name.toLowerCase().includes(s)) ||
            (a.customer_email && a.customer_email.toLowerCase().includes(s)) ||
            (a.customer_phone && a.customer_phone.includes(s)) ||
            (a.car_plate && a.car_plate.toLowerCase().includes(s))
          );
        }

        return filtered.sort((a, b) => b.appointment_date.localeCompare(a.appointment_date) || b.appointment_time.localeCompare(a.appointment_time));
      } else {
        const queryParams = new URLSearchParams(filters).toString();
        const res = await fetch(`${API_BASE}/admin/appointments?${queryParams}`);
        if (!res.ok) throw new Error('Unauthorized admin access');
        return await res.json();
      }
    },

    updateStatus: async (id, data) => {
      if (standaloneMode) {
        await delay(400);
        const { status, new_date, new_time, slot_id } = data;
        const app = mockDB.appointments.find(a => a.id === parseInt(id));
        if (!app) throw new Error('Appointment not found');

        const oldSlotId = app.slot_id;

        if (status === 'rescheduled') {
          const newSlot = mockDB.timeSlots.find(s => s.id === parseInt(slot_id));
          if (!newSlot || newSlot.is_available === 0) {
            throw new Error('Target time slot is unavailable.');
          }

          // Atomically update
          const oldSlot = mockDB.timeSlots.find(s => s.id === oldSlotId);
          if (oldSlot) oldSlot.is_available = 1;

          newSlot.is_available = 0;
          app.status = 'rescheduled';
          app.appointment_date = new_date;
          app.appointment_time = new_time;
          app.slot_id = newSlot.id;
        } else {
          app.status = status;
          if (status === 'rejected' || status === 'cancelled') {
            const oldSlot = mockDB.timeSlots.find(s => s.id === oldSlotId);
            if (oldSlot) oldSlot.is_available = 1;
          } else if (status === 'accepted') {
            const oldSlot = mockDB.timeSlots.find(s => s.id === oldSlotId);
            if (oldSlot) oldSlot.is_available = 0;
          }
        }

        saveMockDB();
        return { message: `Appointment status updated to ${status}.` };
      } else {
        const res = await fetch(`${API_BASE}/admin/appointments/${id}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Status update failed');
        }
        return await res.json();
      }
    },

    getReports: async () => {
      if (standaloneMode) {
        await delay(300);
        const total = mockDB.appointments.length;
        const pending = mockDB.appointments.filter(a => a.status === 'pending').length;
        const accepted = mockDB.appointments.filter(a => a.status === 'accepted').length;
        
        let revenue = 0;
        mockDB.appointments.forEach(app => {
          if (app.status === 'accepted' || app.status === 'rescheduled') {
            const service = mockDB.services.find(s => s.id === app.service_id);
            if (service) revenue += service.price;
          }
        });

        // Service distributions
        const serviceCounts = {};
        mockDB.appointments.forEach(app => {
          serviceCounts[app.service_id] = (serviceCounts[app.service_id] || 0) + 1;
        });

        const servicesData = Object.keys(serviceCounts).map(srvId => {
          const srv = mockDB.services.find(s => s.id === parseInt(srvId)) || {};
          return {
            name_en: srv.name_en || 'Unknown',
            name_ar: srv.name_ar || 'غير معروف',
            count: serviceCounts[srvId]
          };
        });

        // Daily trend
        const dateCounts = {};
        mockDB.appointments.forEach(app => {
          dateCounts[app.appointment_date] = (dateCounts[app.appointment_date] || 0) + 1;
        });

        const dailyTrend = Object.keys(dateCounts).map(date => {
          return { date, count: dateCounts[date] };
        }).sort((a, b) => a.date.localeCompare(b.date));

        return {
          summary: { total, pending, accepted, revenue },
          services: servicesData,
          dailyTrend
        };
      } else {
        const res = await fetch(`${API_BASE}/admin/reports`);
        if (!res.ok) throw new Error('Unauthorized');
        return await res.json();
      }
    },

    getSlots: async () => {
      if (standaloneMode) {
        await delay(100);
        return mockDB.timeSlots;
      } else {
        const res = await fetch(`${API_BASE}/admin/slots`);
        return await res.json();
      }
    },

    addSlot: async (date, time) => {
      if (standaloneMode) {
        await delay(200);
        const exists = mockDB.timeSlots.some(s => s.slot_date === date && s.slot_time === time);
        if (exists) {
          throw new Error('This time slot already exists.');
        }

        const newSlot = {
          id: mockDB.timeSlots.length + 1,
          slot_date: date,
          slot_time: time,
          is_available: 1
        };

        mockDB.timeSlots.push(newSlot);
        saveMockDB();
        return { message: 'Slot created successfully.', slotId: newSlot.id };
      } else {
        const res = await fetch(`${API_BASE}/admin/slots`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date, time })
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to add slot');
        }
        return await res.json();
      }
    },

    deleteSlot: async (id) => {
      if (standaloneMode) {
        await delay(200);
        // Check if booked by any active booking
        const booked = mockDB.appointments.some(a => a.slot_id === parseInt(id) && (a.status === 'pending' || a.status === 'accepted'));
        if (booked) {
          throw new Error('Cannot delete slot. It has active client bookings.');
        }

        mockDB.timeSlots = mockDB.timeSlots.filter(s => s.id !== parseInt(id));
        saveMockDB();
        return { message: 'Slot deleted successfully.' };
      } else {
        const res = await fetch(`${API_BASE}/admin/slots/${id}`, { method: 'DELETE' });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || 'Failed to delete slot');
        }
        return await res.json();
      }
    }
  }
};

// Auto-run health check
checkServerHealth();
window.API = API;
