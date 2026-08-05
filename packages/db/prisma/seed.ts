import { PrismaClient, BookingStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Full permission catalog — must mirror packages/types/src/permissions.ts
const SEED_PERMISSION_CATALOG = [
  { action: '*',               description: 'Super Admin - All Permissions', category: 'admin' },
  { action: 'bookings:create',   description: 'Create bookings',             category: 'bookings' },
  { action: 'bookings:read-own', description: 'View own bookings',           category: 'bookings' },
  { action: 'bookings:read-all', description: 'View all bookings',           category: 'bookings' },
  { action: 'bookings:update',   description: 'Update booking status',       category: 'bookings' },
  { action: 'bookings:delete',   description: 'Cancel/delete bookings',      category: 'bookings' },
  { action: 'users:create',      description: 'Create employees',            category: 'users' },
  { action: 'users:read',        description: 'View employees',              category: 'users' },
  { action: 'users:update',      description: 'Edit employees',              category: 'users' },
  { action: 'users:delete',      description: 'Deactivate employees',        category: 'users' },
  { action: 'roles:create',      description: 'Create roles',               category: 'roles' },
  { action: 'roles:read',        description: 'View roles',                 category: 'roles' },
  { action: 'roles:update',      description: 'Edit roles',                 category: 'roles' },
  { action: 'roles:delete',      description: 'Delete roles',               category: 'roles' },
  { action: 'services:create',   description: 'Create services',            category: 'services' },
  { action: 'services:read',     description: 'View services',              category: 'services' },
  { action: 'services:update',   description: 'Edit services',              category: 'services' },
  { action: 'services:delete',   description: 'Delete services',            category: 'services' },
  { action: 'shifts:create',     description: 'Create shifts',              category: 'shifts' },
  { action: 'shifts:read',       description: 'View shifts',                category: 'shifts' },
  { action: 'shifts:update',     description: 'Edit shifts',                category: 'shifts' },
  { action: 'shifts:delete',     description: 'Delete shifts',              category: 'shifts' },
  { action: 'company:read',      description: 'View company settings',      category: 'company' },
  { action: 'company:update',    description: 'Edit company settings',      category: 'company' },
  { action: 'branches:create',   description: 'Create branches',            category: 'branches' },
  { action: 'branches:read',     description: 'View branches',              category: 'branches' },
  { action: 'branches:update',   description: 'Edit branches',              category: 'branches' },
  { action: 'branches:delete',   description: 'Delete branches',            category: 'branches' },
  { action: 'customers:create',  description: 'Create customers',           category: 'customers' },
  { action: 'customers:read',    description: 'View customers',             category: 'customers' },
  { action: 'customers:update',  description: 'Edit customers',             category: 'customers' },
  { action: 'customers:delete',  description: 'Delete customers',           category: 'customers' },
  { action: 'notifications:read',description: 'View notifications',         category: 'notifications' },
];

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Create company
  const company = await prisma.company.upsert({
    where: { slug: 'glow-salon' },
    update: {},
    create: {
      name: 'Glow Salon',
      slug: 'glow-salon',
      primaryColor: '#6C5CE7',
      timezone: 'Asia/Colombo',
    },
  });

  // 2. Create branch
  const branch = await prisma.branch.upsert({
    where: { id: 1 },
    update: {},
    create: {
      companyId: company.id,
      name: 'Colombo Branch',
      address: '45 Galle Road',
      city: 'Colombo',
      timezone: 'Asia/Colombo',
    },
  });

  // 3. Create full permission catalog
  const dbPermissions: Record<string, number> = {};

  for (const perm of SEED_PERMISSION_CATALOG) {
    const dbPerm = await prisma.permission.upsert({
      where: { action: perm.action },
      update: { description: perm.description, category: perm.category },
      create: perm,
    });
    dbPermissions[perm.action] = dbPerm.id;
  }

  // 4. Create roles
  const ownerRole = await prisma.role.upsert({
    where: { companyId_name: { companyId: company.id, name: 'Owner' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'Owner',
      isSystem: true,
    },
  });

  const stylistRole = await prisma.role.upsert({
    where: { companyId_name: { companyId: company.id, name: 'Stylist' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'Stylist',
      isSystem: true,
    },
  });

  // 5. Link permissions to roles
  // Owner gets "*"
  await prisma.rolePermission.upsert({
    where: { roleId_permissionId: { roleId: ownerRole.id, permissionId: dbPermissions['*'] } },
    update: {},
    create: { roleId: ownerRole.id, permissionId: dbPermissions['*'] },
  });

  // Stylist gets own bookings, shifts, services
  const stylistPerms = ['bookings:read-own', 'bookings:create', 'shifts:read', 'services:read'];
  for (const action of stylistPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: stylistRole.id, permissionId: dbPermissions[action] } },
      update: {},
      create: { roleId: stylistRole.id, permissionId: dbPermissions[action] },
    });
  }

  // 6. Create users
  const passwordHash = await bcrypt.hash('Admin@123', 12);

  // Admin User (Owner)
  const adminUser = await prisma.user.upsert({
    where: { companyId_email: { companyId: company.id, email: 'admin@glow.com' } },
    update: {},
    create: {
      companyId: company.id,
      email: 'admin@glow.com',
      passwordHash,
      firstName: 'Admin',
      lastName: 'User',
      isOwner: true,
    },
  });

  // Sarah (Stylist)
  const stylistUser = await prisma.user.upsert({
    where: { companyId_email: { companyId: company.id, email: 'sarah@glow.com' } },
    update: {},
    create: {
      companyId: company.id,
      email: 'sarah@glow.com',
      passwordHash,
      firstName: 'Sarah',
      lastName: 'Stylist',
      isOwner: false,
    },
  });

  // Link users to roles
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: ownerRole.id } },
    update: {},
    create: { userId: adminUser.id, roleId: ownerRole.id },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: stylistUser.id, roleId: stylistRole.id } },
    update: {},
    create: { userId: stylistUser.id, roleId: stylistRole.id },
  });

  // Link users to branches
  await prisma.userBranch.upsert({
    where: { userId_branchId: { userId: adminUser.id, branchId: branch.id } },
    update: {},
    create: { companyId: company.id, userId: adminUser.id, branchId: branch.id },
  });

  await prisma.userBranch.upsert({
    where: { userId_branchId: { userId: stylistUser.id, branchId: branch.id } },
    update: {},
    create: { companyId: company.id, userId: stylistUser.id, branchId: branch.id },
  });

  // 7. Services & Categories
  const category = await prisma.serviceCategory.upsert({
    where: { companyId_name: { companyId: company.id, name: 'Hair Services' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'Hair Services',
      description: 'All haircuts, styling, and treatments',
    },
  });

  let haircutService = await prisma.service.findFirst({
    where: { companyId: company.id, name: 'Haircut' },
  });

  if (!haircutService) {
    haircutService = await prisma.service.create({
      data: {
        companyId: company.id,
        categoryId: category.id,
        name: 'Haircut',
        description: 'Standard custom haircut and styling',
        basePrice: 2500, // $25.00
        baseDuration: 30, // 30 minutes
        bufferTime: 5,
      },
    });
  }

  let facialService = await prisma.service.findFirst({
    where: { companyId: company.id, name: 'Facial' },
  });

  if (!facialService) {
    facialService = await prisma.service.create({
      data: {
        companyId: company.id,
        categoryId: category.id,
        name: 'Facial',
        description: 'Deep cleansing and hydration treatment',
        basePrice: 5000, // $50.00
        promotionalPrice: 4000, // $40.00
        baseDuration: 60, // 60 minutes
        bufferTime: 10,
      },
    });
  }

  // Assign Sarah to Haircut service if not already assigned
  const existingStylistService = await prisma.stylistService.findFirst({
    where: { userId: stylistUser.id, serviceId: haircutService.id },
  });

  if (!existingStylistService) {
    await prisma.stylistService.create({
      data: {
        companyId: company.id,
        userId: stylistUser.id,
        serviceId: haircutService.id,
      },
    });
  }

  // 8. Create Customer
  const customer = await prisma.customer.upsert({
    where: { companyId_phone: { companyId: company.id, phone: '0771234567' } },
    update: {},
    create: {
      companyId: company.id,
      name: 'John Doe',
      phone: '0771234567',
      email: 'john@gmail.com',
    },
  });

  // 9. Create Shift for Stylist (Sarah works Mon-Fri 9 AM to 5 PM)
  const existingShift = await prisma.shift.findFirst({
    where: { userId: stylistUser.id, branchId: branch.id, dayOfWeek: 1 },
  });

  if (!existingShift) {
    await prisma.shift.create({
      data: {
        companyId: company.id,
        userId: stylistUser.id,
        branchId: branch.id,
        dayOfWeek: 1, // Monday
        startTime: '09:00',
        endTime: '17:00',
      },
    });
  }

  // 10. Create Booking: John -> Haircut -> Sarah
  const bookingDate = new Date();
  bookingDate.setHours(10, 0, 0, 0); // 10:00 AM

  const bookingEndDate = new Date(bookingDate.getTime() + 30 * 60 * 1000); // 10:30 AM

  const existingBooking = await prisma.booking.findFirst({
    where: {
      customerId: customer.id,
      stylistId: stylistUser.id,
      date: bookingDate,
    },
  });

  let bookingId = existingBooking?.id;

  if (!existingBooking) {
    const booking = await prisma.booking.create({
      data: {
        companyId: company.id,
        branchId: branch.id,
        stylistId: stylistUser.id,
        customerId: customer.id,
        date: bookingDate,
        startTime: bookingDate,
        endTime: bookingEndDate,
        status: BookingStatus.CONFIRMED,
        isRequested: true,
        services: {
          create: {
            companyId: company.id,
            serviceId: haircutService.id,
            price: haircutService.basePrice,
            duration: haircutService.baseDuration,
          },
        },
      },
    });
    bookingId = booking.id;
  }

  console.log('✅ Seed complete!');
  console.log("   Company: " + company.name + " (slug: " + company.slug + ")");
  console.log("   Owner: " + adminUser.email + " / Admin@123");
  console.log("   Branch: " + branch.name);
  console.log("   Stylist: " + stylistUser.firstName);
  console.log("   Customer: " + customer.name);
  console.log("   Booking ID: " + bookingId);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
