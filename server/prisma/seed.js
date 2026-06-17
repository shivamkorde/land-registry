const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hash = (pwd) => bcrypt.hashSync(pwd, 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@landregistry.gov' },
    update: {},
    create: {
      fullname: 'System Admin',
      email: 'admin@landregistry.gov',
      phone: '9000000001',
      aadhaar: '100000000001',
      password: hash('Admin@123'),
      role: 'admin',
    },
  });

  const officer = await prisma.user.upsert({
    where: { email: 'officer@landregistry.gov' },
    update: {},
    create: {
      fullname: 'Revenue Officer',
      email: 'officer@landregistry.gov',
      phone: '9000000002',
      aadhaar: '100000000002',
      password: hash('Officer@123'),
      role: 'officer',
    },
  });

  const citizen = await prisma.user.upsert({
    where: { email: 'citizen@example.com' },
    update: {},
    create: {
      fullname: 'Test Citizen',
      email: 'citizen@example.com',
      phone: '9000000003',
      aadhaar: '100000000003',
      password: hash('Citizen@123'),
      role: 'citizen',
    },
  });

  console.log('Seeded users:', { admin: admin.email, officer: officer.email, citizen: citizen.email });
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
