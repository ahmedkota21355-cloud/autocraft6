/**
 * AUTO CRAFT Client Authentication and Registration Module
 */

const Auth = {
  initLogin: () => {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;

    // Reset error messages
    const errorDiv = document.getElementById('login-error');
    if (errorDiv) {
      errorDiv.style.display = 'none';
      errorDiv.innerText = '';
    }

    loginForm.onsubmit = async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('login-email-input').value.trim();
      const password = document.getElementById('login-pwd-input').value;
      
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerText;
      
      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span>';
        
        const response = await API.auth.login(email, password);
        
        // Refresh session state and links
        await window.checkSession();
        
        // Clear fields
        loginForm.reset();
        
        // Route appropriately
        if (window.appState.user.role === 'admin') {
          window.location.hash = '#/admin';
        } else {
          window.location.hash = '#/dashboard';
        }
      } catch (err) {
        if (errorDiv) {
          errorDiv.style.display = 'block';
          errorDiv.innerText = window.appState.currentLang === 'ar' 
            ? 'خطأ في البريد الإلكتروني أو كلمة المرور.' 
            : err.message || 'Invalid email or password.';
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = originalText;
      }
    };
  },

  initRegister: () => {
    const registerForm = document.getElementById('register-form');
    if (!registerForm) return;

    const errorDiv = document.getElementById('register-error');
    if (errorDiv) {
      errorDiv.style.display = 'none';
      errorDiv.innerText = '';
    }

    registerForm.onsubmit = async (e) => {
      e.preventDefault();

      const name = document.getElementById('reg-name').value.trim();
      const phone = document.getElementById('reg-phone').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-pwd').value;
      const brand = document.getElementById('reg-brand').value.trim();
      const model = document.getElementById('reg-model').value.trim();
      const year = document.getElementById('reg-year').value.trim();
      const license_plate = document.getElementById('reg-plate').value.trim();

      // Client Side Validation
      let validationError = '';
      if (!name || !phone || !email || !password || !brand || !model || !year || !license_plate) {
        validationError = window.appState.currentLang === 'ar' 
          ? 'يرجى تعبئة جميع الحقول المطلوبة.' 
          : 'Please fill in all fields.';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        validationError = window.appState.currentLang === 'ar'
          ? 'صيغة البريد الإلكتروني غير صالحة.'
          : 'Invalid email format.';
      } else if (isNaN(year) || parseInt(year) < 1950 || parseInt(year) > 2027) {
        validationError = window.appState.currentLang === 'ar'
          ? 'سنة صنع السيارة غير منطقية.'
          : 'Please enter a valid vehicle year (e.g. 1950 - 2027).';
      }

      if (validationError) {
        if (errorDiv) {
          errorDiv.style.display = 'block';
          errorDiv.innerText = validationError;
        }
        return;
      }

      const submitBtn = registerForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerText;

      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span>';

        const payload = {
          name, phone, email, password,
          brand, model, year: parseInt(year), license_plate
        };

        await API.auth.register(payload);
        await window.checkSession();
        
        registerForm.reset();
        window.location.hash = '#/dashboard';
      } catch (err) {
        if (errorDiv) {
          errorDiv.style.display = 'block';
          errorDiv.innerText = err.message || 'Registration failed.';
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = originalText;
      }
    };
  }
};

window.Auth = Auth;
