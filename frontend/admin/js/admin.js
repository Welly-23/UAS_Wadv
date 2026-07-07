const API_URL = 'http://localhost:5000';

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const logoutBtn = document.getElementById('logout-btn');
  const searchInput = document.getElementById('search-input');

  // Page Routing / Verification check
  const isDashboard = window.location.pathname.includes('dashboard.html');
  const token = localStorage.getItem('admin_token');

  if (isDashboard) {
    if (!token) {
      window.location.href = 'login.html';
      return;
    }
    
    // Set admin username display
    const adminUsername = localStorage.getItem('admin_username') || 'admin';
    const usernameEl = document.getElementById('admin-username');
    if (usernameEl) {
      usernameEl.textContent = adminUsername;
    }

    // Fetch and display data
    fetchBookings();

    // Set up search filter
    if (searchInput) {
      searchInput.addEventListener('input', filterBookings);
    }
  }

  // Handle Login form
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // Handle Logout
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }
});

let allBookings = []; // Local cache for filtering

// Handle Admin Login
async function handleLogin(e) {
  e.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!username || !password) {
    showToast('Harap isi username dan password!', 'error');
    return;
  }

  const submitBtn = e.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Memverifikasi...';

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login gagal');
    }

    // Save token and info
    localStorage.setItem('admin_token', data.token);
    localStorage.setItem('admin_username', data.admin.username);

    showToast('Login berhasil! Mengalihkan ke dashboard...', 'success');
    
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1500);

  } catch (error) {
    console.error('Login error:', error);
    showToast(error.message || 'Username atau password salah.', 'error');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Masuk ke Dashboard';
  }
}

// Fetch all bookings for Admin
async function fetchBookings() {
  const tableBody = document.getElementById('bookings-table-body');
  if (!tableBody) return;

  const token = localStorage.getItem('admin_token');

  try {
    const response = await fetch(`${API_URL}/booking`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.status === 401 || response.status === 403) {
      // Unauthorized/Expired
      handleLogout();
      return;
    }

    if (!response.ok) {
      throw new Error('Gagal mengambil data booking');
    }

    allBookings = await response.json();
    renderBookingsTable(allBookings);
    updateKPIs(allBookings);

  } catch (error) {
    console.error('Fetch bookings error:', error);
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" class="loading-state" style="color: var(--error)">
          Terjadi kesalahan saat memuat data booking. Pastikan server API berjalan di ${API_URL}.
        </td>
      </tr>
    `;
  }
}

// Render Bookings Table rows
function renderBookingsTable(bookings) {
  const tableBody = document.getElementById('bookings-table-body');
  if (!tableBody) return;

  if (bookings.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">Tidak ada jadwal kunjungan ditemukan.</td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = '';
  bookings.forEach((booking, index) => {
    // Format date nicely (indonesian style)
    const formattedDate = new Date(booking.bookingDate).toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>
        <div class="visitor-details">
          <span class="visitor-name">${booking.visitorName}</span>
          <span class="visitor-meta">📧 ${booking.visitorEmail}</span>
          <span class="visitor-meta">📞 ${booking.visitorPhone}</span>
        </div>
      </td>
      <td>
        <span class="badge-unit">${booking.unit.name} (${booking.unit.size})</span>
      </td>
      <td>
        <div class="datetime-cell">
          <span>${formattedDate}</span>
          <span class="datetime-time">🕒 ${booking.bookingTime} WIB</span>
        </div>
      </td>
      <td>
        <p class="notes-text">${booking.notes || '-'}</p>
      </td>
      <td style="text-align: center;">
        <button class="btn-delete" onclick="confirmDeleteBooking(${booking.id}, '${booking.visitorName}')">Hapus</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

// Filter bookings by search query
function filterBookings(e) {
  const query = e.target.value.toLowerCase();
  const filtered = allBookings.filter(booking => {
    return (
      booking.visitorName.toLowerCase().includes(query) ||
      booking.visitorPhone.includes(query) ||
      booking.unit.name.toLowerCase().includes(query)
    );
  });
  renderBookingsTable(filtered);
}

// Trigger Delete API
window.confirmDeleteBooking = async function(id, visitorName) {
  if (!confirm(`Apakah Anda yakin ingin menghapus jadwal kunjungan dari "${visitorName}"?`)) {
    return;
  }

  const token = localStorage.getItem('admin_token');

  try {
    const response = await fetch(`${API_URL}/booking/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Gagal menghapus booking');
    }

    showToast('Jadwal kunjungan berhasil dihapus!', 'success');
    
    // Refresh table and stats
    fetchBookings();

  } catch (error) {
    console.error('Delete error:', error);
    showToast(error.message || 'Gagal menghapus jadwal kunjungan.', 'error');
  }
};

// Update dashboard numbers
function updateKPIs(bookings) {
  const totalEl = document.getElementById('kpi-total-bookings');
  const studioEl = document.getElementById('kpi-studio-bookings');
  const largeEl = document.getElementById('kpi-large-bookings');

  if (totalEl) totalEl.textContent = bookings.length;

  if (studioEl) {
    const studioCount = bookings.filter(b => b.unit.name.toLowerCase().includes('studio')).length;
    studioEl.textContent = studioCount;
  }

  if (largeEl) {
    const largeCount = bookings.filter(b => 
      b.unit.name.toLowerCase().includes('1 bedroom') || 
      b.unit.name.toLowerCase().includes('2 bedroom')
    ).length;
    largeEl.textContent = largeCount;
  }
}

// Handle Logout
function handleLogout() {
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_username');
  window.location.href = 'login.html';
}

// Toast helper
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  const toastIcon = toast.querySelector('.toast-icon');
  const toastContent = toast.querySelector('.toast-content');

  toast.className = 'toast';
  toast.classList.add(type);

  if (type === 'success') {
    toastIcon.textContent = '✓';
  } else if (type === 'error') {
    toastIcon.textContent = '✗';
  }

  toastContent.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}
