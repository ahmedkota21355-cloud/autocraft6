/**
 * AUTO CRAFT SPA Core Application & Router Module
 */

// Translation dictionary
const TRANSLATIONS = {
  en: {
    nav_home: 'Home',
    nav_services: 'Services',
    nav_about: 'About',
    nav_contact: 'Contact',
    nav_book: 'Book Appointment',
    nav_login: 'Login',
    nav_logout: 'Logout',
    nav_dashboard: 'Dashboard',
    nav_admin: 'Admin Dashboard',

    hero_title: 'Your Car, Our Craft',
    hero_subtitle: 'Experience high-end automotive service tailored for luxury and performance vehicles.',
    hero_book_btn: 'Book Appointment',
    hero_login_btn: 'Client Login',

    about_title: 'About AUTO CRAFT',
    about_text_1: 'Established in 2018, AUTO CRAFT represents the absolute pinnacle of automotive care. We combine advanced diagnostic engineering with artisanal mechanical dedication.',
    about_text_2: 'Our state-of-the-art facility is equipped to handle premium imports, exotic supercars, and high-performance daily vehicles. Every service is logged, certified, and fully warrantied.',
    about_feature_1: 'German & Italian Specialists',
    about_feature_2: '150-Point Computer Diagnostics',
    about_feature_3: 'OEM Genuine Certified Parts',
    about_feature_4: 'Certified Master Techs',

    contact_title: 'Get In Touch',
    contact_phone: 'Phone Number',
    contact_whatsapp: 'WhatsApp Support',
    contact_loc_title: 'Location & Hours',
    contact_loc_text: 'King Fahd Road, Al Malaz, Riyadh, Saudi Arabia',
    contact_hours: 'Saturday – Thursday: 9:00 AM – 6:00 PM',
    contact_form_title: 'Send Us a Message',
    contact_form_name: 'Your Name',
    contact_form_email: 'Your Email',
    contact_form_msg: 'Message details...',
    contact_form_submit: 'Submit Message',
    contact_success: 'Thank you! Your message has been sent successfully.',

    service_title: 'Our Premium Services',
    service_subtitle: 'Explore our catalog of custom-tailored maintenance, tuning, and structural repair services.',
    service_price_from: 'Starting from',
    service_book_btn: 'Book This Service',

    login_title: 'Sign In to AUTO CRAFT',
    login_email: 'Email Address',
    login_pwd: 'Password',
    login_submit: 'Sign In',
    login_no_acc: 'Don\'t have an account?',
    login_register_link: 'Create one now',

    register_title: 'Create Your Profile',
    register_subtitle: 'Provide your details and vehicle information for tailored service schedules.',
    register_section_personal: 'Personal Information',
    register_name: 'Full Name',
    register_phone: 'Phone Number',
    register_section_car: 'Vehicle Information',
    register_car_brand: 'Car Brand (e.g. BMW, Porsche)',
    register_car_model: 'Model (e.g. M4, 911 Carrera)',
    register_car_year: 'Production Year',
    register_car_plate: 'License Plate (e.g. ABC 1234)',
    register_submit: 'Register Profile',
    register_has_acc: 'Already have an account?',
    register_login_link: 'Sign In here',

    footer_slogan: 'Engineered Precision, Artisanal Care.',
    footer_copy: '© 2026 AUTO CRAFT. All rights reserved.',

    dashboard_welcome: 'Welcome back,',
    dashboard_car_info: 'My Vehicle Info',
    dashboard_upcoming: 'Upcoming Bookings',
    dashboard_history: 'Service History',
    dashboard_edit_btn: 'Edit Profile & Vehicle',
    dashboard_save_btn: 'Save Changes',
    dashboard_cancel_btn: 'Cancel',
    dashboard_no_upcoming: 'You have no scheduled bookings.',
    dashboard_no_history: 'No previous service records found.',
    dashboard_review_title: 'Rate Our Service',
    dashboard_review_submit: 'Submit Review',

    admin_title: 'Control Center',
    admin_pending_tasks: 'Pending Requests',
    admin_active_bookings: 'Total Scheduled',
    admin_completed: 'Completed Services',
    admin_est_revenue: 'Estimated Revenue',
    admin_filter_search: 'Search Customer / Plate...',
    admin_filter_status: 'All Statuses',
    admin_filter_date: 'All Dates',
    admin_btn_accept: 'Accept',
    admin_btn_reject: 'Reject',
    admin_btn_reschedule: 'Reschedule',
    admin_manage_slots: 'Manage Time Slots',
    admin_add_slot_btn: 'Add Available Slot',
    admin_service_distribution: 'Service Popularity',
    admin_daily_bookings: 'Daily Booking Trends',
    admin_reschedule_modal_title: 'Select Reschedule Time',
    admin_reschedule_submit: 'Confirm Change',

    booking_title: 'Book Your Service',
    booking_step_1: 'Select Service Type',
    booking_step_2: 'Select Date',
    booking_step_3: 'Select Time Slot',
    booking_step_4: 'Additional Notes',
    booking_notes_placeholder: 'Describe any specific symptoms or custom requirements...',
    booking_confirm_btn: 'Confirm Appointment',
    booking_success_msg: 'Appointment requested successfully! You will receive a SMS/WhatsApp confirmation shortly.'
  },
  ar: {
    nav_home: 'الرئيسية',
    nav_services: 'الخدمات',
    nav_about: 'من نحن',
    nav_contact: 'اتصل بنا',
    nav_book: 'حجز موعد',
    nav_login: 'دخول العملاء',
    nav_logout: 'تسجيل الخروج',
    nav_dashboard: 'لوحة التحكم',
    nav_admin: 'لوحة الإشراف',

    hero_title: 'سيارتك، حرفتنا',
    hero_subtitle: 'اختبر خدمة سيارات فاخرة مخصصة للسيارات الراقية والرياضية.',
    hero_book_btn: 'احجز موعداً الآن',
    hero_login_btn: 'تسجيل دخول العملاء',

    about_title: 'عن أوتو كرافت',
    about_text_1: 'تأسس مركز أوتو كرافت (AUTO CRAFT) في عام 2018، ويمثل القمة المطلقة في العناية بالسيارات. نحن نجمع بين الهندسة التشخيصية المتقدمة والتفاني الميكانيكي الحرفي.',
    about_text_2: 'تم تجهيز مركزنا الحديث للتعامل مع السيارات المستوردة الفاخرة، والسيارات الرياضية الفائقة. جميع الخدمات لدينا مسجلة ومعتمدة ومضمونة بالكامل.',
    about_feature_1: 'أخصائيو السيارات الألمانية والإيطالية',
    about_feature_2: 'فحص كمبيوتر شامل لـ 150 نقطة',
    about_feature_3: 'قطع غيار أصلية معتمدة OEM',
    about_feature_4: 'فنيون ماستر معتمدون',

    contact_title: 'تواصل معنا',
    contact_phone: 'رقم الهاتف',
    contact_whatsapp: 'دعم الواتساب',
    contact_loc_title: 'الموقع وأوقات العمل',
    contact_loc_text: 'طريق الملك فهد، الملز، الرياض، المملكة العربية السعودية',
    contact_hours: 'السبت – الخميس: 9:00 صباحاً – 6:00 مساءً',
    contact_form_title: 'أرسل لنا رسالة',
    contact_form_name: 'اسمك الكريم',
    contact_form_email: 'بريدك الإلكتروني',
    contact_form_msg: 'تفاصيل الرسالة...',
    contact_form_submit: 'إرسال الرسالة',
    contact_success: 'شكراً لك! تم إرسال رسالتك بنجاح.',

    service_title: 'خدماتنا المميزة',
    service_subtitle: 'اكتشف كتالوج خدمات الصيانة والتعديل والإصلاح الهيكلي المصممة خصيصاً لك.',
    service_price_from: 'تبدأ من',
    service_book_btn: 'احجز هذه الخدمة',

    login_title: 'تسجيل الدخول إلى أوتو كرافت',
    login_email: 'البريد الإلكتروني',
    login_pwd: 'كلمة المرور',
    login_submit: 'تسجيل الدخول',
    login_no_acc: 'ليس لديك حساب؟',
    login_register_link: 'أنشئ حسابك الآن',

    register_title: 'إنشاء حساب جديد',
    register_subtitle: 'أدخل بياناتك ومعلومات سيارتك للحصول على جداول صيانة مخصصة.',
    register_section_personal: 'المعلومات الشخصية',
    register_name: 'الاسم الكامل',
    register_phone: 'رقم الجوال',
    register_section_car: 'معلومات المركبة',
    register_car_brand: 'ماركة السيارة (مثال: بورش، بي إم دبليو)',
    register_car_model: 'الموديل (مثال: كاريرا 911، M4)',
    register_car_year: 'سنة الصنع',
    register_car_plate: 'رقم اللوحة (مثال: أ ب ج 1234)',
    register_submit: 'تسجيل الحساب',
    register_has_acc: 'لديك حساب بالفعل؟',
    register_login_link: 'سجل دخولك هنا',

    footer_slogan: 'دقة هندسية، رعاية حرفية.',
    footer_copy: '© 2026 أوتو كرافت. جميع الحقوق محفوظة.',

    dashboard_welcome: 'مرحباً بك مجدداً،',
    dashboard_car_info: 'معلومات مركبتي',
    dashboard_upcoming: 'المواعيد القادمة',
    dashboard_history: 'سجل الصيانة السابق',
    dashboard_edit_btn: 'تعديل الحساب والمركبة',
    dashboard_save_btn: 'حفظ التغييرات',
    dashboard_cancel_btn: 'إلغاء',
    dashboard_no_upcoming: 'ليس لديك مواعيد مجدولة حالياً.',
    dashboard_no_history: 'لا توجد سجلات صيانة سابقة.',
    dashboard_review_title: 'قيم جودة الخدمة',
    dashboard_review_submit: 'إرسال التقييم',

    admin_title: 'مركز التحكم والإشراف',
    admin_pending_tasks: 'الطلبات المعلقة',
    admin_active_bookings: 'إجمالي المجدولة',
    admin_completed: 'الخدمات المنجزة',
    admin_est_revenue: 'الإيرادات المتوقعة',
    admin_filter_search: 'البحث باسم العميل أو اللوحة...',
    admin_filter_status: 'كل الحالات',
    admin_filter_date: 'كل التواريخ',
    admin_btn_accept: 'قبول',
    admin_btn_reject: 'رفض',
    admin_btn_reschedule: 'إعادة جدولة',
    admin_manage_slots: 'إدارة الفترات الزمنية',
    admin_add_slot_btn: 'إضافة فترة متاحة',
    admin_service_distribution: 'شعبية الخدمات',
    admin_daily_bookings: 'معدل الحجوزات اليومي',
    admin_reschedule_modal_title: 'اختر الموعد الجديد',
    admin_reschedule_submit: 'تأكيد التعديل',

    booking_title: 'حجز خدمات الصيانة',
    booking_step_1: 'اختر نوع الخدمة',
    booking_step_2: 'اختر التاريخ',
    booking_step_3: 'اختر الوقت المتاح',
    booking_step_4: 'ملاحظات إضافية',
    booking_notes_placeholder: 'اكتب أي أعراض تواجهها أو طلبات خاصة بصيانة سيارتك...',
    booking_confirm_btn: 'تأكيد حجز الموعد',
    booking_success_msg: 'تم إرسال طلب الحجز بنجاح! ستتلقى رسالة تأكيد عبر الواتساب/الجوال قريباً.'
  }
};

// Global App State
window.appState = {
  currentLang: localStorage.getItem('AUTOCRAFT_LANG') || 'en',
  user: null, // Logged in user context
  car: null,  // Logged in user car
  services: []
};

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Initialize API Client (performs server validation/mock setup)
  await API.init();

  // 2. Load Language Preference
  setLanguage(window.appState.currentLang);

  // 3. Check Session status
  await checkSession();

  // 4. Initial Route Dispatch
  handleRoute();
  window.addEventListener('hashchange', handleRoute);

  // 5. Setup Language Toggle Buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const lang = e.target.getAttribute('data-lang');
      setLanguage(lang);
    });
  });

  // 6. Contact Form handler
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const successDiv = document.getElementById('contact-success-msg');
      successDiv.style.display = 'block';
      contactForm.reset();
      setTimeout(() => { successDiv.style.display = 'none'; }, 4000);
    });
  }
});

// Session Validation Helper
async function checkSession() {
  try {
    const data = await API.auth.me();
    window.appState.user = data.user;
    window.appState.car = data.car;
  } catch (err) {
    window.appState.user = null;
    window.appState.car = null;
  }
  updateNavbar();
}

// Update Navbar links depending on session state
function updateNavbar() {
  const guestLinks = document.querySelectorAll('.nav-guest');
  const userLinks = document.querySelectorAll('.nav-user');
  const adminLinks = document.querySelectorAll('.nav-admin-link');

  if (window.appState.user) {
    guestLinks.forEach(l => l.style.display = 'none');
    
    if (window.appState.user.role === 'admin') {
      userLinks.forEach(l => l.style.display = 'none');
      adminLinks.forEach(l => l.style.display = 'block');
    } else {
      userLinks.forEach(l => l.style.display = 'block');
      adminLinks.forEach(l => l.style.display = 'none');
    }
  } else {
    guestLinks.forEach(l => l.style.display = 'block');
    userLinks.forEach(l => l.style.display = 'none');
    adminLinks.forEach(l => l.style.display = 'none');
  }
}

// Set Application Language and layout alignment
function setLanguage(lang) {
  window.appState.currentLang = lang;
  localStorage.setItem('AUTOCRAFT_LANG', lang);

  // Set RTL or LTR document direction
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;

  // Toggle active styling on language button
  document.querySelectorAll('.lang-btn').forEach(btn => {
    if (btn.getAttribute('data-lang') === lang) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Apply translations to all elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach(elem => {
    const key = elem.getAttribute('data-i18n');
    if (TRANSLATIONS[lang][key]) {
      elem.innerText = TRANSLATIONS[lang][key];
    }
  });

  // Apply placeholder translations
  document.querySelectorAll('[data-i18n-placeholder]').forEach(elem => {
    const key = elem.getAttribute('data-i18n-placeholder');
    if (TRANSLATIONS[lang][key]) {
      elem.setAttribute('placeholder', TRANSLATIONS[lang][key]);
    }
  });

  // Trigger dynamic page content refreshes on language change
  const currentHash = window.location.hash || '#/';
  if (currentHash === '#/services') {
    renderServicesPage();
  } else if (currentHash === '#/dashboard' && window.Dashboard) {
    window.Dashboard.render();
  } else if (currentHash === '#/admin' && window.Admin) {
    window.Admin.render();
  } else if (currentHash === '#/book' && window.Booking) {
    window.Booking.render();
  }
}

// Client-Side Router
async function handleRoute() {
  const hash = window.location.hash || '#/';
  
  // Hide all sections
  document.querySelectorAll('.app-page').forEach(page => {
    page.style.display = 'none';
  });

  // Update navbar links active status
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === hash) {
      a.classList.add('active');
    } else {
      a.classList.remove('active');
    }
  });

  // Routing conditions
  if (hash === '#/') {
    document.getElementById('page-home').style.display = 'block';
  } else if (hash === '#/services') {
    document.getElementById('page-services').style.display = 'block';
    renderServicesPage();
  } else if (hash === '#/about') {
    document.getElementById('page-about').style.display = 'block';
  } else if (hash === '#/contact') {
    document.getElementById('page-contact').style.display = 'block';
  } else if (hash === '#/login') {
    if (window.appState.user) {
      window.location.hash = window.appState.user.role === 'admin' ? '#/admin' : '#/dashboard';
      return;
    }
    document.getElementById('page-login').style.display = 'block';
    if (window.Auth) window.Auth.initLogin();
  } else if (hash === '#/register') {
    if (window.appState.user) {
      window.location.hash = '#/dashboard';
      return;
    }
    document.getElementById('page-register').style.display = 'block';
    if (window.Auth) window.Auth.initRegister();
  } else if (hash === '#/dashboard') {
    if (!window.appState.user) {
      window.location.hash = '#/login';
      return;
    }
    document.getElementById('page-dashboard').style.display = 'block';
    if (window.Dashboard) window.Dashboard.init();
  } else if (hash === '#/admin') {
    if (!window.appState.user || window.appState.user.role !== 'admin') {
      window.location.hash = '#/login';
      return;
    }
    document.getElementById('page-admin').style.display = 'block';
    if (window.Admin) window.Admin.init();
  } else if (hash === '#/book') {
    if (!window.appState.user) {
      // Prompt login, redirecting back to book
      window.location.hash = '#/login';
      return;
    }
    document.getElementById('page-booking').style.display = 'block';
    if (window.Booking) window.Booking.init();
  }

  // Scroll to top
  window.scrollTo(0, 0);
}

// Render dynamic Services grid on the services page
async function renderServicesPage() {
  const container = document.getElementById('services-grid');
  if (!container) return;

  container.innerHTML = '<div class="loader"></div>';

  try {
    const list = await API.services.list();
    window.appState.services = list;
    
    container.innerHTML = '';
    
    list.forEach(service => {
      const isArabic = window.appState.currentLang === 'ar';
      const name = isArabic ? service.name_ar : service.name_en;
      const desc = isArabic ? service.description_ar : service.description_en;
      const iconName = service.icon || 'droplet';
      
      let svgIcon = '';
      if (iconName === 'droplet') {
        svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="service-icon"><path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-11-7-11S5 10.7 5 15a7 7 0 0 0 7 7z"/></svg>`;
      } else if (iconName === 'cpu') {
        svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="service-icon"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3"/></svg>`;
      } else if (iconName === 'disc') {
        svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="service-icon"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>`;
      } else if (iconName === 'clipboard') {
        svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="service-icon"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>`;
      } else if (iconName === 'zap') {
        svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="service-icon"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
      }

      const card = document.createElement('div');
      card.className = 'service-card animate-fade-in';
      card.innerHTML = `
        <div class="card-icon-container">
          ${svgIcon}
        </div>
        <h3>${name}</h3>
        <p>${desc}</p>
        <div class="card-footer">
          <div class="price-info">
            <span class="price-label" data-i18n="service_price_from">${TRANSLATIONS[window.appState.currentLang].service_price_from}</span>
            <span class="price-val">$${service.price}</span>
          </div>
          <button class="btn btn-red btn-sm book-srv-btn" data-id="${service.id}">
            ${TRANSLATIONS[window.appState.currentLang].service_book_btn}
          </button>
        </div>
      `;
      
      // Bind click on booking button
      card.querySelector('.book-srv-btn').addEventListener('click', () => {
        window.location.hash = `#/book?service=${service.id}`;
      });

      container.appendChild(card);
    });
  } catch (err) {
    container.innerHTML = `<p class="error-msg">Failed to load services. Please check connection.</p>`;
  }
}

// Global functions for logout triggers
async function logoutUser() {
  try {
    await API.auth.logout();
    window.appState.user = null;
    window.appState.car = null;
    updateNavbar();
    window.location.hash = '#/';
  } catch (err) {
    console.error('Logout failed:', err);
  }
}

window.logoutUser = logoutUser;
window.checkSession = checkSession;
window.updateNavbar = updateNavbar;
window.TRANSLATIONS = TRANSLATIONS;
