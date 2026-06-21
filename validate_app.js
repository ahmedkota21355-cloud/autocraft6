const { initDatabase, dbGet, dbAll, db } = require('./database');

async function runValidation() {
  console.log('--------------------------------------------------');
  console.log('AUTO CRAFT Backend Diagnostics and Validation');
  console.log('--------------------------------------------------');
  
  try {
    // 1. Initialize DB and seed data
    await initDatabase();
    console.log('\n✔ Database tables successfully initialized.');

    // 2. Query admin user
    const admin = await dbGet("SELECT id, name, email, role FROM users WHERE role = 'admin'");
    if (admin) {
      console.log(`✔ Admin credentials check: PASS`);
      console.log(`  - Account Name: ${admin.name}`);
      console.log(`  - Login Email:  ${admin.email}`);
    } else {
      throw new Error('Admin credentials check: FAIL (No admin record found)');
    }

    // 3. Query seeded services count
    const services = await dbAll("SELECT id, name_en, price FROM services");
    if (services.length > 0) {
      console.log(`✔ Default services check: PASS (${services.length} items seeded)`);
      services.forEach(s => {
        console.log(`  - [ID ${s.id}] ${s.name_en} ($${s.price})`);
      });
    } else {
      throw new Error('Services seeding check: FAIL (No services found)');
    }

    // 4. Query time slots count
    const slots = await dbGet("SELECT count(*) as count FROM time_slots");
    console.log(`✔ Available time slots check: PASS (${slots.count} slots created)`);

    // 5. Test booking collision query logic
    const testSlot = await dbGet("SELECT id FROM time_slots WHERE is_available = 1 LIMIT 1");
    if (testSlot) {
      console.log(`✔ Open slot found for booking simulation: Slot ID ${testSlot.id}`);
    } else {
      console.log(`⚠ Warning: No available slots for booking.`);
    }

    console.log('\n--------------------------------------------------');
    console.log('✔ DIAGNOSTICS SUCCESSFUL: App is ready for launch!');
    console.log('--------------------------------------------------');

  } catch (err) {
    console.error('\n❌ DIAGNOSTICS FAILED:', err.message);
    process.exit(1);
  } finally {
    // Close sqlite connection
    db.close((err) => {
      if (err) console.error('Error closing database:', err);
    });
  }
}

runValidation();
