# AUTO CRAFT - Premium Car Maintenance Center Portal

A professional, modern, and fully responsive web application for the high-end automotive workshop **AUTO CRAFT**. Styled with a premium dark automotive theme ( Obsidian Black, Carbon Grays, Silver Chrome, and Racing Crimson Red), featuring full bi-directional support for English and Arabic.

---

## 🚀 Key Features

1. **Premium Responsive Design:** Custom-tailored layouts (CSS Grid/Flexbox) optimized for mobile, tablet, and desktop viewports with fluid animations.
2. **Dual-Mode Architecture (Zero-Install Preview):** 
   - **Standalone Mode:** If launched directly by opening `public/index.html` in a web browser, the site uses a simulated in-browser database (`localStorage`) to mimic all functions (booking slots, registering, profile editing, reviews, admin charts) with no server installation needed.
   - **Express API Mode:** If running on a Node.js server, the frontend communicates via HTTP/REST APIs with secure session management.
3. **Customer Account Portal:** Customers register their profiles and vehicle details (Brand, Model, Year, Plate) to view scheduled appointments and log previous service records.
4. **Interactive Scheduler:** Interactive date-scrolling calendar that queries available slots and handles double-booking checks at the database transaction level.
5. **Admin Control Panel:** Dedicated dashboard displaying scheduling metrics (Pending, Booked, revenue estimation), appointment status adjustments (accept, reject, reschedule modal), available slot managers, and service popularity charts.
6. **Simulated Reminders:** Auto-sends simulated client booking alerts (represented as floating custom WhatsApp notification toast banners).

---

## 🔑 Test Credentials

Use these credentials to evaluate the site in either Standalone or Express mode:

### 1. Administrative Account
* **Email Address:** `admin@autocraft.com`
* **Password:** `AdminPassword123`
* **Role:** Administrator (Full control over appointments, slot generation, and reports)

### 2. Demo Customer Account
* **Email:** `customer@autocraft.com`
* **Password:** `CustomerPassword123`
* **Vehicle Seeded:** Toyota Camry 2022 (Plate: ABC 1234)

---

## 📂 File Directory

```
autocraft/
├── package.json               # Backend dependency declarations
├── server.js                  # Express API server & routes mapping
├── database.js                # SQLite schema setup and mock data seeding
├── validate_app.js            # Diagnostics script to test queries
├── middleware/
│   └── auth.js                # JWT validation & role checking
└── public/                    # Single Page Application frontend
    ├── index.html             # SPA structural template
    ├── css/
    │   └── styles.css         # Dark automotive styling & responsiveness
    └── js/
        ├── api.js             # API communications client & LocalStorage mock DB
        ├── app.js             # SPA Router and EN/AR language toggle dictionary
        ├── auth.js            # Input validation & auth form handlers
        ├── booking.js         # Interactive calendar picker & WhatsApp alert
        ├── dashboard.js       # Customer records, profile edits, & reviews
        └── admin.js           # Admin stats, rescheduling, & metric bars
```

---

## 🛠️ Installation & Launch

To run the backend server and use the live SQL database, ensure you have [Node.js](https://nodejs.org/) installed:

### Step 1: Install Dependencies
Open your command terminal, navigate to the `autocraft` folder, and execute:
```bash
npm install
```

### Step 2: Run Diagnostics
Test that the SQLite database registers tables and populates seed items by running:
```bash
node validate_app.js
```
*(You should see all check-marks pass with a diagnostic success message)*

### Step 3: Run the Web Server
Launch the Express application:
```bash
npm start
```
The server will boot on: **`http://localhost:3000`**

Open this address in your browser. All booking, user registration, updates, and reviews will now be saved securely in the SQL database file `autocraft.db`.

---

## 📊 Database Schema Details

The application stores data in **SQLite** using the following tables:

* **`users`**: Customer and employee credentials (emails are unique, passwords are encrypted using `bcrypt`).
* **`cars`**: Vehicle brand, model, year, and license plate connected via foreign keys to the owner.
* **`services`**: Maintenance items (Oil change, Engine repair, Brake service, etc.) storing prices, duration, and translation strings.
* **`time_slots`**: Days and times allocated by admins. Standardized dates (`YYYY-MM-DD`) and times (`HH:MM`) with occupancy indicators (`is_available = 0/1`).
* **`appointments`**: Customer reservations linking users, cars, services, and time slots with pending, accepted, rescheduled, or cancelled statuses.
* **`reviews`**: Client comments and star ratings (1 to 5).
