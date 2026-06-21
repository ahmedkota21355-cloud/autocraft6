/**
 * AUTO CRAFT Administrative Dashboard Module
 */

const Admin = {
  rescheduleAppId: null,
  rescheduleDate: null,
  rescheduleSlotId: null,
  rescheduleSlotTime: null,

  init: async () => {
    // Hide reschedule modal initially
    const modal = document.getElementById('admin-reschedule-modal');
    if (modal) modal.style.display = 'none';

    // Set default date filter value to empty
    document.getElementById('admin-filter-date').value = '';
    document.getElementById('admin-filter-search').value = '';
    document.getElementById('admin-filter-status').value = '';

    await Admin.render();

    // Bind filters
    document.getElementById('admin-filter-search').oninput = Admin.loadBookings;
    document.getElementById('admin-filter-status').onchange = Admin.loadBookings;
    document.getElementById('admin-filter-date').onchange = Admin.loadBookings;

    // Bind reschedule modal buttons
    const closeModalBtn = document.getElementById('admin-reschedule-close');
    if (closeModalBtn) {
      closeModalBtn.onclick = () => {
        document.getElementById('admin-reschedule-modal').style.display = 'none';
      };
    }
    const cancelModalBtn = document.getElementById('admin-reschedule-cancel');
    if (cancelModalBtn) {
      cancelModalBtn.onclick = () => {
        document.getElementById('admin-reschedule-modal').style.display = 'none';
      };
    }

    // Bind slot management add slot
    const addSlotForm = document.getElementById('admin-add-slot-form');
    if (addSlotForm) {
      addSlotForm.onsubmit = Admin.handleAddSlot;
    }
  },

  render: async () => {
    await Admin.loadReports();
    await Admin.loadBookings();
    await Admin.loadSlotsGrid();
  },

  loadReports: async () => {
    try {
      const reports = await API.admin.getReports();
      
      // Update cards
      document.getElementById('stat-pending').innerText = reports.summary.pending;
      document.getElementById('stat-active').innerText = reports.summary.accepted;
      document.getElementById('stat-revenue').innerText = `$${reports.summary.revenue.toLocaleString()}`;

      // Render Service Distribution Bars
      const serviceBars = document.getElementById('report-service-bars');
      if (serviceBars) {
        serviceBars.innerHTML = '';
        if (reports.services.length === 0) {
          serviceBars.innerHTML = '<p class="empty-text">No service data available.</p>';
        } else {
          // Find max count to scale widths
          const maxCount = Math.max(...reports.services.map(s => s.count), 1);
          
          reports.services.forEach(srv => {
            const serviceName = window.appState.currentLang === 'ar' ? srv.name_ar : srv.name_en;
            const percentage = (srv.count / maxCount) * 100;
            
            const barContainer = document.createElement('div');
            barContainer.className = 'report-bar-item';
            barContainer.innerHTML = `
              <div class="report-bar-label">
                <span>${serviceName}</span>
                <span><strong>${srv.count}</strong></span>
              </div>
              <div class="report-bar-track">
                <div class="report-bar-fill" style="width: ${percentage}%"></div>
              </div>
            `;
            serviceBars.appendChild(barContainer);
          });
        }
      }

      // Render Daily Trend Bars
      const dailyBars = document.getElementById('report-daily-bars');
      if (dailyBars) {
        dailyBars.innerHTML = '';
        if (reports.dailyTrend.length === 0) {
          dailyBars.innerHTML = '<p class="empty-text">No daily trends recorded.</p>';
        } else {
          const maxCount = Math.max(...reports.dailyTrend.map(d => d.count), 1);
          
          reports.dailyTrend.slice(-7).forEach(day => {
            const percentage = (day.count / maxCount) * 100;
            
            const barContainer = document.createElement('div');
            barContainer.className = 'report-bar-item';
            barContainer.innerHTML = `
              <div class="report-bar-label">
                <span>${day.date}</span>
                <span><strong>${day.count}</strong></span>
              </div>
              <div class="report-bar-track">
                <div class="report-bar-fill" style="width: ${percentage}%"></div>
              </div>
            `;
            dailyBars.appendChild(barContainer);
          });
        }
      }

    } catch (err) {
      console.error('Failed to load admin stats:', err);
    }
  },

  loadBookings: async () => {
    const listContainer = document.getElementById('admin-bookings-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<div class="loader"></div>';

    const search = document.getElementById('admin-filter-search').value;
    const status = document.getElementById('admin-filter-status').value;
    const date = document.getElementById('admin-filter-date').value;

    try {
      const bookings = await API.admin.getBookings({ search, status, date });
      listContainer.innerHTML = '';

      if (bookings.length === 0) {
        listContainer.innerHTML = `<p class="empty-text">${
          window.appState.currentLang === 'ar' ? 'لم يتم العثور على أي حجوزات.' : 'No bookings found matching filters.'
        }</p>`;
        return;
      }

      bookings.forEach(app => {
        const card = document.createElement('div');
        card.className = `admin-booking-card animate-fade-in`;
        
        const serviceName = window.appState.currentLang === 'ar' ? app.service_name_ar : app.service_name_en;
        const displayTime = Booking.formatTime(app.appointment_time);
        const statusLabel = Dashboard.getStatusTranslation(app.status);

        card.innerHTML = `
          <div class="abc-header">
            <div>
              <span class="status-pill status-${app.status}">${statusLabel}</span>
              <strong style="margin-left: 8px; font-size: 1.1rem; color:#fff;">${serviceName}</strong>
            </div>
            <span class="abc-price">$${app.service_price}</span>
          </div>
          <div class="abc-body-grid">
            <div>
              <div class="abc-label">${window.appState.currentLang === 'ar' ? 'العميل:' : 'Customer:'}</div>
              <div class="abc-val">${app.customer_name}</div>
              <div style="font-size:0.8rem; color:#888;">📞 ${app.customer_phone} | ✉️ ${app.customer_email}</div>
            </div>
            <div>
              <div class="abc-label">${window.appState.currentLang === 'ar' ? 'السيارة:' : 'Vehicle:'}</div>
              <div class="abc-val">${app.car_brand} ${app.car_model} (${app.car_year})</div>
              <div style="font-size:0.8rem; color:#888;">🚗 ${window.appState.currentLang === 'ar' ? 'اللوحة:' : 'Plate:'} ${app.car_plate}</div>
            </div>
            <div>
              <div class="abc-label">${window.appState.currentLang === 'ar' ? 'التوقيت الجاري:' : 'Schedule:'}</div>
              <div class="abc-val">${app.appointment_date}</div>
              <div style="font-size:0.85rem; color:#d51822;">⏰ ${displayTime}</div>
            </div>
          </div>
          ${app.notes ? `<div class="abc-notes">📝 <strong>Notes:</strong> ${app.notes}</div>` : ''}
          
          <div class="abc-actions">
            ${app.status === 'pending' || app.status === 'rescheduled' ? `
              <button class="btn btn-red btn-xs accept-btn" data-id="${app.id}">${window.TRANSLATIONS[window.appState.currentLang].admin_btn_accept}</button>
              <button class="btn btn-border btn-xs reject-btn" data-id="${app.id}">${window.TRANSLATIONS[window.appState.currentLang].admin_btn_reject}</button>
              <button class="btn btn-border btn-xs reschedule-btn" data-id="${app.id}" data-date="${app.appointment_date}">${window.TRANSLATIONS[window.appState.currentLang].admin_btn_reschedule}</button>
            ` : ''}
            
            ${app.status === 'accepted' ? `
              <button class="btn btn-red btn-xs complete-btn" data-id="${app.id}">${window.appState.currentLang === 'ar' ? 'إكمال الخدمة' : 'Complete Service'}</button>
              <button class="btn btn-border btn-xs reject-btn" data-id="${app.id}">${window.TRANSLATIONS[window.appState.currentLang].admin_btn_reject}</button>
              <button class="btn btn-border btn-xs reschedule-btn" data-id="${app.id}" data-date="${app.appointment_date}">${window.TRANSLATIONS[window.appState.currentLang].admin_btn_reschedule}</button>
            ` : ''}
          </div>
        `;

        // Action Handlers
        const acceptBtn = card.querySelector('.accept-btn');
        if (acceptBtn) {
          acceptBtn.onclick = () => Admin.changeStatus(app.id, 'accepted');
        }

        const rejectBtn = card.querySelector('.reject-btn');
        if (rejectBtn) {
          rejectBtn.onclick = () => {
            if (confirm(window.appState.currentLang === 'ar' ? 'هل أنت متأكد من رفض هذا الحجز؟' : 'Are you sure you want to reject this booking?')) {
              Admin.changeStatus(app.id, 'rejected');
            }
          };
        }

        const completeBtn = card.querySelector('.complete-btn');
        if (completeBtn) {
          completeBtn.onclick = () => Admin.changeStatus(app.id, 'completed');
        }

        const rescheduleBtn = card.querySelector('.reschedule-btn');
        if (rescheduleBtn) {
          rescheduleBtn.onclick = () => {
            Admin.openRescheduleModal(app.id, app.appointment_date);
          };
        }

        listContainer.appendChild(card);
      });

    } catch (err) {
      listContainer.innerHTML = '<p class="error-text">Failed to load schedules.</p>';
    }
  },

  changeStatus: async (id, status) => {
    try {
      await API.admin.updateStatus(id, { status });
      await Admin.render();
    } catch (err) {
      alert('Failed to update status.');
    }
  },

  openRescheduleModal: (appId, originalDate) => {
    Admin.rescheduleAppId = appId;
    Admin.rescheduleDate = null;
    Admin.rescheduleSlotId = null;
    Admin.rescheduleSlotTime = null;

    const modal = document.getElementById('admin-reschedule-modal');
    modal.style.display = 'flex';

    // Draw Date buttons in modal starting tomorrow
    const datesContainer = document.getElementById('reschedule-date-grid');
    datesContainer.innerHTML = '';

    const slotsContainer = document.getElementById('reschedule-slots-grid');
    slotsContainer.innerHTML = `<p class="info-placeholder">${
      window.appState.currentLang === 'ar' ? 'اختر تاريخاً لعرض الأوقات.' : 'Select a date to view slots.'
    }</p>`;

    const now = new Date();
    const dates = [];
    for (let i = 1; i <= 14; i++) {
      const d = new Date();
      d.setDate(now.getDate() + i);
      if (d.getDay() === 0) continue; // Skip Sundays
      dates.push(d);
    }

    dates.forEach(d => {
      const dStr = d.toISOString().split('T')[0];
      const weekday = d.toLocaleDateString(window.appState.currentLang, { weekday: 'short' });
      const dayNum = d.getDate();

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'resch-day-btn';
      btn.innerHTML = `<strong>${weekday}</strong><br>${dayNum}`;
      
      btn.onclick = async () => {
        document.querySelectorAll('.resch-day-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        Admin.rescheduleDate = dStr;
        Admin.rescheduleSlotId = null;
        Admin.rescheduleSlotTime = null;

        // Fetch slots
        slotsContainer.innerHTML = '<div class="loader"></div>';
        try {
          const slots = await API.appointments.getSlots(dStr);
          slotsContainer.innerHTML = '';
          
          if (slots.length === 0) {
            slotsContainer.innerHTML = '<p class="empty-text text-center">No slots available</p>';
            return;
          }

          slots.forEach(slot => {
            const slotBtn = document.createElement('button');
            slotBtn.type = 'button';
            slotBtn.className = 'resch-time-btn';
            slotBtn.innerText = Booking.formatTime(slot.slot_time);
            
            slotBtn.onclick = () => {
              document.querySelectorAll('.resch-time-btn').forEach(b => b.classList.remove('active'));
              slotBtn.classList.add('active');
              Admin.rescheduleSlotId = slot.id;
              Admin.rescheduleSlotTime = slot.slot_time;
            };

            slotsContainer.appendChild(slotBtn);
          });
        } catch (e) {
          slotsContainer.innerHTML = '<p class="error-text">Failed to load slots</p>';
        }
      };

      datesContainer.appendChild(btn);
    });

    // Handle submit inside modal
    document.getElementById('admin-reschedule-submit').onclick = async () => {
      if (!Admin.rescheduleDate || !Admin.rescheduleSlotId) {
        alert(window.appState.currentLang === 'ar' ? 'يرجى تحديد التاريخ والوقت.' : 'Please select date and time slot.');
        return;
      }

      try {
        await API.admin.updateStatus(Admin.rescheduleAppId, {
          status: 'rescheduled',
          new_date: Admin.rescheduleDate,
          new_time: Admin.rescheduleSlotTime,
          slot_id: Admin.rescheduleSlotId
        });

        modal.style.display = 'none';
        await Admin.render();
      } catch (err) {
        alert(err.message || 'Failed to reschedule.');
      }
    };
  },

  loadSlotsGrid: async () => {
    const container = document.getElementById('admin-slots-grid');
    if (!container) return;

    container.innerHTML = '<div class="loader"></div>';

    try {
      const slots = await API.admin.getSlots();
      container.innerHTML = '';

      if (slots.length === 0) {
        container.innerHTML = '<p class="empty-text">No managed time slots available.</p>';
        return;
      }

      // Render only future or current slots (limit to 60 for UI clarity)
      slots.slice(0, 80).forEach(slot => {
        const div = document.createElement('div');
        div.className = `admin-slot-item ${slot.is_available === 1 ? 'available' : 'occupied'}`;
        
        const displayTime = Booking.formatTime(slot.slot_time);
        const statusLabel = slot.is_available === 1 
          ? (window.appState.currentLang === 'ar' ? 'متاح' : 'Available') 
          : (window.appState.currentLang === 'ar' ? 'محجوز' : 'Booked');

        div.innerHTML = `
          <div class="asi-info">
            <strong>${slot.slot_date}</strong>
            <div>${displayTime} (${statusLabel})</div>
          </div>
          ${slot.is_available === 1 ? `
            <button class="asi-delete-btn" data-id="${slot.id}">&times;</button>
          ` : ''}
        `;

        const delBtn = div.querySelector('.asi-delete-btn');
        if (delBtn) {
          delBtn.onclick = async () => {
            if (confirm(window.appState.currentLang === 'ar' ? 'هل أنت متأكد من حذف هذه الفترة؟' : 'Are you sure you want to delete this slot?')) {
              try {
                await API.admin.deleteSlot(slot.id);
                Admin.loadSlotsGrid();
              } catch (e) {
                alert(e.message || 'Failed to delete slot.');
              }
            }
          };
        }

        container.appendChild(div);
      });
    } catch (e) {
      container.innerHTML = '<p class="error-text">Failed to load slots list.</p>';
    }
  },

  handleAddSlot: async (e) => {
    e.preventDefault();

    const date = document.getElementById('admin-new-slot-date').value;
    const time = document.getElementById('admin-new-slot-time').value;

    if (!date || !time) {
      alert(window.appState.currentLang === 'ar' ? 'يرجى تعبئة التاريخ والوقت.' : 'Please enter date and time.');
      return;
    }

    try {
      await API.admin.addSlot(date, time);
      document.getElementById('admin-new-slot-date').value = '';
      document.getElementById('admin-new-slot-time').value = '';
      
      await Admin.loadSlotsGrid();
    } catch (err) {
      alert(err.message || 'Failed to add slot.');
    }
  }
};

window.Admin = Admin;
