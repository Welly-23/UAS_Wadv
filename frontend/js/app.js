const API_URL = 'http://localhost:5000';

document.addEventListener('DOMContentLoaded', () => {
  // Navigation Background Change on Scroll
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Fetch Units
  fetchUnits();

  // Booking Form Submission
  const bookingForm = document.getElementById('booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', handleBookingSubmit);
  }
});

// Format Price to Rupiah
function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(number);
}

// Fetch all units from backend
async function fetchUnits() {
  const unitGrid = document.getElementById('unit-grid');
  const unitSelect = document.getElementById('unit-select');

  if (!unitGrid) return;

  try {
    unitGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">Memuat tipe unit apartemen...</div>';

    const response = await fetch(`${API_URL}/unit`);
    if (!response.ok) {
      throw new Error('Gagal mengambil data unit');
    }

    const units = await response.json();
    
    // Clear loading message
    unitGrid.innerHTML = '';
    
    // Reset unit select options (keep the default one)
    if (unitSelect) {
      unitSelect.innerHTML = '<option value="" disabled selected>Pilih Tipe Unit</option>';
    }

    if (units.length === 0) {
      unitGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">Tidak ada data unit tersedia.</div>';
      return;
    }

    units.forEach(unit => {
      // 1. Render Card in Grid
      const card = document.createElement('div');
      card.className = 'unit-card animate-fade-in';
      card.innerHTML = `
        <div class="unit-img-wrapper">
          <img src="${unit.image}" alt="${unit.name}" class="unit-img" onerror="this.src='https://placehold.co/600x400/111827/d97706?text=${encodeURIComponent(unit.name)}'">
          <span class="unit-badge">${unit.size}</span>
        </div>
        <div class="unit-info">
          <h3 class="unit-name">${unit.name}</h3>
          <div class="unit-details">
            <span class="unit-detail-item">
              <i class="unit-icon">📐</i> ${unit.size}
            </span>
            <span class="unit-detail-item">
              <i class="unit-icon">🛏️</i> ${unit.name.includes('Studio') ? 'Multifungsi' : unit.name.includes('1 Bedroom') ? '1 Kamar' : '2 Kamar'}
            </span>
          </div>
          <p class="unit-description">${unit.description}</p>
          <div class="unit-footer">
            <div>
              <div class="unit-price-label">Mulai Dari</div>
              <div class="unit-price">${formatRupiah(unit.price)}</div>
            </div>
            <button class="btn btn-primary nav-btn" onclick="selectUnitForBooking(${unit.id}, '${unit.name}')">Pilih Unit</button>
          </div>
        </div>
      `;
      unitGrid.appendChild(card);

      // 2. Render Option in Select Dropdown
      if (unitSelect) {
        const option = document.createElement('option');
        option.value = unit.id;
        option.textContent = `${unit.name} (${unit.size})`;
        unitSelect.appendChild(option);
      }
    });

  } catch (error) {
    console.error('Fetch units error:', error);
    unitGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; color: var(--error);">
        Gagal memuat tipe unit apartemen. Pastikan server backend Anda berjalan di ${API_URL}.
      </div>
    `;
  }
}

// Function triggered when visitor clicks "Pilih Unit" on a card
window.selectUnitForBooking = function(unitId, unitName) {
  const unitSelect = document.getElementById('unit-select');
  if (unitSelect) {
    unitSelect.value = unitId;
  }
  
  // Scroll to booking section
  const bookingSection = document.getElementById('booking');
  if (bookingSection) {
    bookingSection.scrollIntoView({ behavior: 'smooth' });
  }

  showToast(`Tipe unit "${unitName}" berhasil dipilih! silakan isi data diri Anda.`, 'success');
};

// Handle booking form submission
async function handleBookingSubmit(e) {
  e.preventDefault();

  const visitorName = document.getElementById('visitor-name').value.trim();
  const visitorEmail = document.getElementById('visitor-email').value.trim();
  const visitorPhone = document.getElementById('visitor-phone').value.trim();
  const bookingDate = document.getElementById('booking-date').value;
  const bookingTime = document.getElementById('booking-time').value;
  const unitId = document.getElementById('unit-select').value;
  const notes = document.getElementById('notes').value.trim();

  // Basic Validation
  if (!visitorName || !visitorEmail || !visitorPhone || !bookingDate || !bookingTime || !unitId) {
    showToast('Harap isi semua field yang wajib!', 'error');
    return;
  }

  // Submit button visual feedback
  const submitBtn = document.querySelector('#booking-form button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Memproses Booking...';

  try {
    const response = await fetch(`${API_URL}/booking`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        visitorName,
        visitorEmail,
        visitorPhone,
        bookingDate,
        bookingTime,
        notes,
        unitId
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Gagal mengirim booking');
    }

    // Success
    showToast('Booking kunjungan berhasil dibuat! Admin kami akan menghubungi Anda.', 'success');
    document.getElementById('booking-form').reset();
    
  } catch (error) {
    console.error('Submit booking error:', error);
    showToast(error.message || 'Terjadi kesalahan saat memproses booking Anda.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
}

// Toast notification helper
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  const toastIcon = toast.querySelector('.toast-icon');
  const toastContent = toast.querySelector('.toast-content');

  // Set class based on type
  toast.className = 'toast'; // Reset
  toast.classList.add(type);
  
  // Set icon
  if (type === 'success') {
    toastIcon.textContent = '✓';
  } else if (type === 'error') {
    toastIcon.textContent = '✗';
  } else {
    toastIcon.textContent = 'ℹ';
  }

  toastContent.textContent = message;
  
  // Show toast
  toast.classList.add('show');

  // Hide toast after 4 seconds
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}
