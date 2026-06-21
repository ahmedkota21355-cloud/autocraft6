/**
 * AUTO CRAFT Customer Dashboard Module
 */

const Dashboard = {
  init: async () => {
    await Dashboard.render();

    // Bind edit profile buttons
    const editBtn = document.getElementById('dash-edit-profile-btn');
    if (editBtn) editBtn.onclick = Dashboard.showEditForm;

    const cancelBtn = document.getElementById('dash-cancel-edit-btn');
    if (cancelBtn) cancelBtn.onclick = Dashboard.hideEditForm;

    const profileForm = document.getElementById('dash-profile-form');
    if (profileForm) profileForm.onsubmit = Dashboard.saveProfile;

    const reviewForm = document.getElementById('dash-review-form');
    if (reviewForm) reviewForm.onsubmit = Dashboard.submitReview;
  },

  render: async () => {
    // 1. Welcome title
    const welcomeName = document.getElementById('dash-welcome-name');
    if (welcomeName && window.appState.user) {
      welcomeName.innerText = window.appState.user.name;
    }

    // 2. Fetch fresh user context from API
    try {
      const data = await API.auth.me();
      window.appState.user = data.user;
      window.appState.car = data.car;
    } catch (err) {
      console.error('Failed to sync session:', err);
    }

    // 3. Render Vehicle card
    const carCard = document.getElementById('dash-car-card');
    if (carCard) {
      if (window.appState.car) {
        carCard.innerHTML = `
          <div class="car-brand-title">${window.appState.car.brand} ${window.appState.car.model}</div>
          <div class="car-details-grid">
            <div>
              <span class="detail-label">${window.appState.currentLang === 'ar' ? 'سنة الصنع:' : 'Year:'}</span>
              <span class="detail-val">${window.appState.car.year}</span>
            </div>
            <div>
              <span class="detail-label">${window.appState.currentLang === 'ar' ? 'رقم اللوحة:' : 'License Plate:'}</span>
              <span class="detail-val">${window.appState.car.license_plate}</span>
            </div>
          </div>
        `;
      } else {
        carCard.innerHTML = `<p>${window.appState.currentLang === 'ar' ? 'لا توجد معلومات سيارة مسجلة.' : 'No vehicle information found.'}</p>`;
      }
    }

    // 4. Fill edit profile fields
    if (window.appState.user) {
      document.getElementById('edit-name').value = window.appState.user.name;
      document.getElementById('edit-phone').value = window.appState.user.phone;
      document.getElementById('edit-email').value = window.appState.user.email;
    }
    if (window.appState.car) {
      document.getElementById('edit-brand').value = window.appState.car.brand;
      document.getElementById('edit-model').value = window.appState.car.model;
      document.getElementById('edit-year').value = window.appState.car.year;
      document.getElementById('edit-plate').value = window.appState.car.license_plate;
    }

    // 5. Fetch appointments history
    await Dashboard.loadAppointments();
  },

  loadAppointments: async () => {
    const upcomingContainer = document.getElementById('dash-upcoming-list');
    const historyContainer = document.getElementById('dash-history-list');

    if (upcomingContainer) upcomingContainer.innerHTML = '<div class="loader"></div>';
    if (historyContainer) historyContainer.innerHTML = '<div class="loader"></div>';

    try {
      const appointments = await API.appointments.myHistory();
      
      const upcoming = [];
      const previous = [];

      const todayStr = new Date().toISOString().split('T')[0];

      appointments.forEach(app => {
        // Classify based on date and status
        if (app.status === 'pending' || app.status === 'accepted' || app.status === 'rescheduled') {
          upcoming.push(app);
        } else {
          previous.push(app);
        }
      });

      // Render Upcoming
      if (upcomingContainer) {
        upcomingContainer.innerHTML = '';
        if (upcoming.length === 0) {
          upcomingContainer.innerHTML = `<p class="empty-text" data-i18n="dashboard_no_upcoming">${TRANSLATIONS[window.appState.currentLang].dashboard_no_upcoming}</p>`;
        } else {
          upcoming.forEach(app => {
            const card = document.createElement('div');
            card.className = `appointment-card status-${app.status} animate-fade-in`;
            
            const serviceName = window.appState.currentLang === 'ar' ? app.service_name_ar : app.service_name_en;
            const displayTime = Booking.formatTime(app.appointment_time);
            const statusLabel = Dashboard.getStatusTranslation(app.status);

            card.innerHTML = `
              <div class="app-card-header">
                <h4>${serviceName}</h4>
                <span class="status-pill status-${app.status}">${statusLabel}</span>
              </div>
              <div class="app-card-body">
                <div>📅 ${app.appointment_date} | ⏰ ${displayTime}</div>
                <div style="font-size:0.85rem; color:#888; margin-top:4px;">🚗 ${app.car_brand} ${app.car_model} [${app.car_plate}]</div>
                ${app.notes ? `<div class="app-card-notes">📝 ${app.notes}</div>` : ''}
              </div>
              ${app.status === 'pending' ? `
                <div class="app-card-footer">
                  <button class="btn btn-border btn-xs cancel-app-btn" data-id="${app.id}">
                    ${window.appState.currentLang === 'ar' ? 'إلغاء الموعد' : 'Cancel Appointment'}
                  </button>
                </div>
              ` : ''}
            `;

            const cancelBtn = card.querySelector('.cancel-app-btn');
            if (cancelBtn) {
              cancelBtn.onclick = async () => {
                if (confirm(window.appState.currentLang === 'ar' ? 'هل أنت متأكد من إلغاء هذا الحجز؟' : 'Are you sure you want to cancel this booking?')) {
                  try {
                    await API.appointments.book({ service_id: null, slot_id: null }); // Live uses PUT cancel
                    // Wait, we can implement client side cancel directly:
                    if (API.isStandalone()) {
                      const dbObj = JSON.parse(localStorage.getItem('AUTOCRAFT_DB'));
                      const found = dbObj.appointments.find(a => a.id === app.id);
                      if (found) {
                        found.status = 'cancelled';
                        const slot = dbObj.timeSlots.find(s => s.id === found.slot_id);
                        if (slot) slot.is_available = 1;
                        localStorage.setItem('AUTOCRAFT_DB', JSON.stringify(dbObj));
                      }
                    } else {
                      await fetch(`/api/appointments/cancel/${app.id}`, { method: 'PUT' });
                    }
                    Dashboard.render();
                  } catch (e) {
                    alert('Cancellation failed.');
                  }
                }
              };
            }

            upcomingContainer.appendChild(card);
          });
        }
      }

      // Render History
      if (historyContainer) {
        historyContainer.innerHTML = '';
        if (previous.length === 0) {
          historyContainer.innerHTML = `<p class="empty-text" data-i18n="dashboard_no_history">${TRANSLATIONS[window.appState.currentLang].dashboard_no_history}</p>`;
        } else {
          previous.forEach(app => {
            const card = document.createElement('div');
            card.className = `appointment-card history-card animate-fade-in`;
            
            const serviceName = window.appState.currentLang === 'ar' ? app.service_name_ar : app.service_name_en;
            const displayTime = Booking.formatTime(app.appointment_time);
            const statusLabel = Dashboard.getStatusTranslation(app.status);

            card.innerHTML = `
              <div class="app-card-header">
                <h4>${serviceName}</h4>
                <span class="status-pill status-${app.status}">${statusLabel}</span>
              </div>
              <div class="app-card-body">
                <div>📅 ${app.appointment_date} | ⏰ ${displayTime}</div>
                <div style="font-size:0.85rem; color:#888; margin-top:4px;">🚗 ${app.car_brand} ${app.car_model}</div>
                <div style="font-weight: bold; color: #e50914; margin-top: 4px;">Price: $${app.service_price}</div>
              </div>
            `;
            historyContainer.appendChild(card);
          });
        }
      }

    } catch (err) {
      console.error(err);
      if (upcomingContainer) upcomingContainer.innerHTML = '<p class="error-text">Failed to load schedules.</p>';
      if (historyContainer) historyContainer.innerHTML = '<p class="error-text">Failed to load records.</p>';
    }
  },

  getStatusTranslation: (status) => {
    const lang = window.appState.currentLang;
    if (lang === 'ar') {
      switch (status) {
        case 'pending': return 'قيد الانتظار';
        case 'accepted': return 'مقبول';
        case 'rejected': return 'مرفوض';
        case 'rescheduled': return 'مجدول مجدداً';
        case 'cancelled': return 'ملغى';
        case 'completed': return 'مكتمل';
        default: return status;
      }
    } else {
      switch (status) {
        case 'pending': return 'Pending Review';
        case 'accepted': return 'Scheduled';
        case 'rejected': return 'Rejected';
        case 'rescheduled': return 'Rescheduled';
        case 'cancelled': return 'Cancelled';
        case 'completed': return 'Completed';
        default: return status;
      }
    }
  },

  showEditForm: () => {
    document.getElementById('dash-profile-info-block').style.display = 'none';
    document.getElementById('dash-profile-edit-block').style.display = 'block';
  },

  hideEditForm: () => {
    document.getElementById('dash-profile-info-block').style.display = 'block';
    document.getElementById('dash-profile-edit-block').style.display = 'none';
  },

  saveProfile: async (e) => {
    e.preventDefault();

    const name = document.getElementById('edit-name').value.trim();
    const phone = document.getElementById('edit-phone').value.trim();
    const email = document.getElementById('edit-email').value.trim();
    
    // Car details
    const brand = document.getElementById('edit-brand').value.trim();
    const model = document.getElementById('edit-model').value.trim();
    const year = document.getElementById('edit-year').value.trim();
    const license_plate = document.getElementById('edit-plate').value.trim();

    const saveBtn = document.getElementById('dash-save-edit-btn');
    const originalText = saveBtn.innerText;

    try {
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<span class="spinner"></span>';

      await API.auth.updateProfile({
        name, phone, email,
        brand, model, year: parseInt(year), license_plate
      });

      // Update local storage representation and views
      await Dashboard.render();
      Dashboard.hideEditForm();
    } catch (err) {
      alert(err.message || 'Failed to update profile.');
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerText = originalText;
    }
  },

  submitReview: async (e) => {
    e.preventDefault();

    const ratingVal = document.getElementById('review-rating-select').value;
    const comment = document.getElementById('review-comment-input').value.trim();

    if (!ratingVal) {
      alert(window.appState.currentLang === 'ar' ? 'يرجى اختيار التقييم بالنجوم.' : 'Please select a star rating.');
      return;
    }

    const submitBtn = document.getElementById('dash-review-submit-btn');
    const originalText = submitBtn.innerText;

    try {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner"></span>';

      await API.reviews.submit({
        rating: parseInt(ratingVal),
        comment
      });

      // Reset review form
      document.getElementById('review-rating-select').value = '';
      document.getElementById('review-comment-input').value = '';

      // Toast success
      alert(window.appState.currentLang === 'ar' 
        ? 'نشكرك على تقييمك! تم إرسال تقييمك بنجاح.' 
        : 'Thank you! Your feedback has been recorded.');
    } catch (err) {
      alert('Failed to submit review.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerText = originalText;
    }
  }
};

window.Dashboard = Dashboard;
