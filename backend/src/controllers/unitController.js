const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllUnits = async (req, res) => {
  try {
    const units = await prisma.unit.findMany();
    return res.status(200).json(units);
  } catch (error) {
    console.error('Error fetching units:', error);
    return res.status(500).json({ message: 'Gagal mengambil data unit apartemen' });
  }
};

module.exports = {
  getAllUnits,
};
