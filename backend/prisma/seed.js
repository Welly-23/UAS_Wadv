const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Seed Admin
  const adminUsername = 'admin';
  const adminPassword = 'passwordadmin123';
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  await prisma.admin.upsert({
    where: { username: adminUsername },
    update: {},
    create: {
      username: adminUsername,
      password: hashedPassword,
    },
  });
  console.log(`Admin account seeded: username = "${adminUsername}", password = "${adminPassword}"`);

  // 2. Seed Units
  const units = [
    {
      name: 'Studio Type',
      description: 'Tipe Studio yang praktis dan minimalis, dirancang khusus untuk kenyamanan profesional muda dan mahasiswa. Dilengkapi dengan area multifungsi yang terintegrasi dan 1 kamar mandi modern.',
      price: 450000000,
      size: '21 m²',
      image: '/images/unit_studio.png',
    },
    {
      name: '1 Bedroom Type',
      description: 'Menawarkan ruang yang lebih lapang dengan pemisahan area tidur dan ruang tamu. Dilengkapi dapur bersih dan balkon privat dengan pemandangan kota. Pilihan ideal untuk pasangan muda.',
      price: 680000000,
      size: '34 m²',
      image: '/images/unit_1bedroom.png',
    },
    {
      name: '2 Bedroom Type',
      description: 'Pilihan terbaik untuk keluarga kecil yang menginginkan kenyamanan maksimal. Memiliki 2 kamar tidur terpisah, ruang keluarga luas, area makan, dapur, serta sirkulasi udara yang sangat baik.',
      price: 980000000,
      size: '48 m²',
      image: '/images/unit_2bedroom.png',
    },
  ];

  for (const unit of units) {
    await prisma.unit.create({
      data: unit,
    });
  }
  console.log('Unit types seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
