/**
 * AUTO CRAFT Car Maintenance Booking Module
 */

const Booking = {
  selectedServiceId: null,
  selectedDate: null,
  selectedSlotId: null,
  
  init: async () => {
    // Reset booking state
    Booking.selectedDate = null;
    Booking.selectedSlotId = null;

    const queryParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
    const serviceParam = queryParams.get('service');
    if (serviceParam) {
      Booking.selectedServiceId = parseInt(serviceParam);
    } else {
      Booking.selectedServiceId = null;
    }

    // Hide success message if showing
    const successMsg = document.getElementById('booking-success');
    if (successMsg) successMsg.style.display = 'none';
    
    const formContainer = document.getElementById('booking-form-content');
    if (formContainer) formContainer.style.display = 'block';

    await Booking.loadServices();
    Booking.renderCalendar();
    Booking.renderSlots(); // will be empty initially

    // Setup submit listener
    const confirmBtn = document.getElementById('booking-submit-btn');
    if (confirmBtn) {
      confirmBtn.onclick = Booking.submitBooking;
    }
  },

  loadServices: async () => {
    const select = document.getElementById('booking-service-select');
    if (!select) return;

    try {
      if (window.appState.services.length === 0) {
        window.appState.services = await API.services.list();
      }

      select.innerHTML = `<option value="">-- ${window.appState.currentLang === 'ar' ? 'اختر خدمة' : 'Select a Service'} --</option>`;
      
      window.appState.services.forEach(s => {
        const name = window.appState.currentLang === 'ar' ? s.name_ar : s.name_en;
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.innerText = `${name} ($${s.price})`;
        if (Booking.selectedServiceId === s.id) {
          opt.selected = true;
        }
        select.appendChild(opt);
      });

      select.onchange = (e) => {
        Booking.selectedServiceId = e.target.value ? parseInt(e.target.value) : null;
      };
    } catch (err) {
      console.error(err);
    }
  },

  renderCalendar: () => {
    const calendarContainer = document.getElementById('booking-calendar-grid');
    if (!calendarContainer) return;

    calendarContainer.innerHTML = '';

    // Generate dates for the next 14 days starting today
    const now = new Date();
    const datesToRender = [];

    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(now.getDate() + i);
      
      // Skip Sundays
      if (d.getDay() === 0) continue;
      datesToRender.push(d);
    }

    datesToRender.forEach(dateObj => {
      const dateStr = dateObj.toISOString().split('T')[0];
      const weekday = dateObj.toLocaleDateString(window.appState.currentLang, { weekday: 'short' });
      const dayNum = dateObj.getDate();
      const month = dateObj.toLocaleDateString(window.appState.currentLang, { month: 'short' });

      const dateBtn = document.createElement('button');
      dateBtn.type = 'button';
      dateBtn.className = 'calendar-day-btn';
      if (Booking.selectedDate === dateStr) {
        dateBtn.classList.add('active');
      }

      dateBtn.innerHTML = `
        <span class="day-name">${weekday}</span>
        <span class="day-number">${dayNum}</span>
        <span class="day-month">${month}</span>
      `;

      dateBtn.onclick = () => {
        // Toggle active style
        document.querySelectorAll('.calendar-day-btn').forEach(btn => btn.classList.remove('active'));
        dateBtn.classList.add('active');
        
        Booking.selectedDate = dateStr;
        Booking.selectedSlotId = null; // Reset slot
        Booking.renderSlots();
      };

      calendarContainer.appendChild(dateBtn);
    });
  },

  renderSlots: async () => {
    const slotsContainer = document.getElementById('booking-slots-container');
    if (!slotsContainer) return;

    slotsContainer.innerHTML = '';

    if (!Booking.selectedDate) {
      slotsContainer.innerHTML = `<p class="info-placeholder">${
        window.appState.currentLang === 'ar' 
          ? 'يرجى اختيار تاريخ أولاً لعرض الأوقات المتاحة.' 
          : 'Please select a date first to view available time slots.'
      }</p>`;
      return;
    }

    slotsContainer.innerHTML = '<div class="loader"></div>';

    try {
      const slots = await API.appointments.getSlots(Booking.selectedDate);
      slotsContainer.innerHTML = '';

      if (slots.length === 0) {
        slotsContainer.innerHTML = `<p class="info-placeholder warning-text">${
          window.appState.currentLang === 'ar' 
            ? 'عذراً، لا توجد أوقات عمل متاحة في هذا اليوم. يرجى اختيار تاريخ آخر.' 
            : 'Sorry, no available time slots found for this day. Please choose another date.'
        }</p>`;
        return;
      }

      slots.forEach(slot => {
        const slotBtn = document.createElement('button');
        slotBtn.type = 'button';
        slotBtn.className = 'slot-time-btn';
        if (Booking.selectedSlotId === slot.id) {
          slotBtn.classList.add('active');
        }

        // Format slot time for display
        const displayTime = Booking.formatTime(slot.slot_time);
        slotBtn.innerText = displayTime;

        slotBtn.onclick = () => {
          document.querySelectorAll('.slot-time-btn').forEach(btn => btn.classList.remove('active'));
          slotBtn.classList.add('active');
          Booking.selectedSlotId = slot.id;
        };

        slotsContainer.appendChild(slotBtn);
      });
    } catch (err) {
      slotsContainer.innerHTML = `<p class="error-msg">Error loading slots. Please refresh.</p>`;
    }
  },

  formatTime: (time24) => {
    const [hourStr, minStr] = time24.split(':');
    const hour = parseInt(hourStr);
    const ampm = hour >= 12 ? (window.appState.currentLang === 'ar' ? 'م' : 'PM') : (window.appState.currentLang === 'ar' ? 'ص' : 'AM');
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayHour}:${minStr} ${ampm}`;
  },

  submitBooking: async () => {
    const errorDiv = document.getElementById('booking-error');
    if (errorDiv) {
      errorDiv.style.display = 'none';
      errorDiv.innerText = '';
    }

    if (!Booking.selectedServiceId) {
      Booking.showError(window.appState.currentLang === 'ar' ? 'يرجى اختيار نوع الخدمة.' : 'Please select a service type.');
      return;
    }
    if (!Booking.selectedDate) {
      Booking.showError(window.appState.currentLang === 'ar' ? 'يرجى تحديد تاريخ الحجز.' : 'Please select an appointment date.');
      return;
    }
    if (!Booking.selectedSlotId) {
      Booking.showError(window.appState.currentLang === 'ar' ? 'يرجى اختيار الوقت المفضل.' : 'Please select a preferred time slot.');
      return;
    }

    const notes = document.getElementById('booking-notes-input').value.trim();
    const confirmBtn = document.getElementById('booking-submit-btn');
    const originalText = confirmBtn.innerText;

    try {
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = '<span class="spinner"></span>';

      const payload = {
        service_id: Booking.selectedServiceId,
        slot_id: Booking.selectedSlotId,
        notes
      };

      const result = await API.appointments.book(payload);

      // Successfully booked! Hide form, show confirmation banner
      document.getElementById('booking-form-content').style.display = 'none';
      
      const successDiv = document.getElementById('booking-success');
      successDiv.style.display = 'block';
      
      // Update success details text
      const serviceObj = window.appState.services.find(s => s.id === Booking.selectedServiceId) || {};
      const serviceName = window.appState.currentLang === 'ar' ? serviceObj.name_ar : serviceObj.name_en;
      
      document.getElementById('success-summary-service').innerText = serviceName;
      document.getElementById('success-summary-date').innerText = Booking.selectedDate;
      document.getElementById('success-summary-time').innerText = Booking.formatTime(result.time);

      // Trigger automatic SMS/WhatsApp simulated notification
      Booking.triggerSimulatedReminder(result.appointmentId, serviceName, Booking.selectedDate, result.time);

      // Reset text fields
      document.getElementById('booking-notes-input').value = '';

      // Redirect user to dashboard after 4 seconds
      setTimeout(() => {
        window.location.hash = '#/dashboard';
      }, 4500);

    } catch (err) {
      Booking.showError(err.message || 'An error occurred while booking.');
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.innerText = originalText;
    }
  },

  showError: (msg) => {
    const errorDiv = document.getElementById('booking-error');
    if (errorDiv) {
      errorDiv.style.display = 'block';
      errorDiv.innerText = msg;
    }
  },

  triggerSimulatedReminder: (id, serviceName, date, time) => {
    // Inject a floating visual notification in the bottom right corners representing a WhatsApp confirmation alert
    const notification = document.createElement('div');
    notification.className = 'whatsapp-alert animate-slide-up';
    notification.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 320px;
      background: rgba(18, 30, 24, 0.95);
      border-left: 4px solid #25d366;
      border-radius: 8px;
      padding: 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(10px);
      z-index: 9999;
      color: #fff;
      font-size: 0.9rem;
      border-top: 1px solid rgba(255,255,255,0.05);
    `;

    const isArabic = window.appState.currentLang === 'ar';
    const title = isArabic ? '💬 إشعار تأكيد AUTO CRAFT' : '💬 AUTO CRAFT Booking Notification';
    const message = isArabic 
      ? `مرحباً ${window.appState.user.name}، تم تأكيد حجزك لخدمة *${serviceName}* بتاريخ *${date}* الساعة *${Booking.formatTime(time)}*. رقم الحجز: #${id}.`
      : `Hi ${window.appState.user.name}, your booking for *${serviceName}* on *${date}* at *${Booking.formatTime(time)}* is successfully placed. ID: #${id}.`;

    notification.innerHTML = `
      <div style="font-weight: bold; margin-bottom: 6px; color: #25d366; display: flex; align-items: center; justify-content: space-between;">
        <span>${title}</span>
        <button onclick="this.parentElement.parentElement.remove()" style="background:none; border:none; color:#888; cursor:pointer; font-size:1.1rem; line-height:1;">&times;</button>
      </div>
      <div>${message}</div>
    `;

    document.body.appendChild(notification);
    
    // Auto remove after 10 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 10000);
  }
};

window.Booking = Booking;
