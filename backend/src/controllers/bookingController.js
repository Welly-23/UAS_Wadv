const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /booking - Get all bookings (Protected)
const getAllBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        unit: {
          select: {
            name: true,
            size: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return res.status(200).json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return res.status(500).json({ message: 'Gagal mengambil data booking kunjungan' });
  }
};

// POST /booking - Create new booking (Public)
const createBooking = async (req, res) => {
  const { visitorName, visitorEmail, visitorPhone, bookingDate, bookingTime, notes, unitId } = req.body;

  // Validation
  if (!visitorName || !visitorEmail || !visitorPhone || !bookingDate || !bookingTime || !unitId) {
    return res.status(400).json({ message: 'Semua field wajib diisi (Nama, Email, Telepon, Tanggal, Waktu, Tipe Unit)' });
  }

  try {
    // Check if unit exists
    const unitExists = await prisma.unit.findUnique({
      where: { id: parseInt(unitId) },
    });

    if (!unitExists) {
      return res.status(404).json({ message: 'Tipe unit apartemen tidak ditemukan' });
    }

    const newBooking = await prisma.booking.create({
      data: {
        visitorName,
        visitorEmail,
        visitorPhone,
        bookingDate,
        bookingTime,
        notes: notes || '',
        unitId: parseInt(unitId),
      },
      include: {
        unit: {
          select: {
            name: true,
          },
        },
      },
    });

    return res.status(201).json({
      message: 'Booking kunjungan berhasil dibuat',
      booking: newBooking,
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat memproses booking kunjungan' });
  }
};

// DELETE /booking/:id - Delete booking (Protected)
const deleteBooking = async (req, res) => {
  const { id } = req.params;

  try {
    const bookingId = parseInt(id);
    if (isNaN(bookingId)) {
      return res.status(400).json({ message: 'ID booking tidak valid' });
    }

    // Check if booking exists
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking kunjungan tidak ditemukan' });
    }

    await prisma.booking.delete({
      where: { id: bookingId },
    });

    return res.status(200).json({ message: 'Booking kunjungan berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting booking:', error);
    return res.status(500).json({ message: 'Gagal menghapus booking kunjungan' });
  }
};

module.exports = {
  getAllBookings,
  createBooking,
  deleteBooking,
};
