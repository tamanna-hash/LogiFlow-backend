/**
 * LogiFlow Demo Seed
 * ─────────────────────────────────────────────────────────────────────────────
 * Creates a complete, interconnected demo environment for all five roles.
 *
 * SAFETY:
 *  • Uses upsert / createMany(skipDuplicates) — safe to rerun
 *  • Refuses to run if NODE_ENV=production
 *  • Never stores plaintext passwords (uses the same argon2 hasher as registration)
 *  • No real bKash/Stripe transactions are created
 *  • Simulated payment records are clearly identified in metadata
 *
 * USAGE:
 *   npm run db:seed           (runs this file)
 *   npm run db:seed:demo      (alias for same)
 *
 * DEMO CREDENTIALS (printed at end):
 *   All demo accounts use the password: Demo@LogiFlow2027
 */

import 'dotenv/config';
import { PrismaClient } from '../generated/prisma';
import argon2 from 'argon2';

// ── Guards ────────────────────────────────────────────────────────────────────

if (process.env.NODE_ENV === 'production') {
  console.error('❌  Seed refused: NODE_ENV=production. Demo seeding must never run against production.');
  process.exit(1);
}

const prisma = new PrismaClient();

// ── Constants ─────────────────────────────────────────────────────────────────

const DEMO_PASSWORD = 'Demo@LogiFlow2027';
const SEED_DATE = new Date('2027-09-01T08:00:00.000Z');

// Fixed CUIDs keep seeding idempotent across reruns
// Hub IDs are resolved at runtime (upserted by name) and written back here
const IDS = {
  // Hubs — resolved after upsert
  hubDhaka:    '',
  hubCumilla:  '',
  hubCTG:      '',

  // Zones — resolved after upsert
  zoneDhakaNorth:  '',
  zoneDhakaSouth:  '',
  zoneCumillaMain: '',
  zoneCTGPort:     '',
  zoneCTGCity:     '',

  // Users — resolved after upsert
  admin:     '',
  ops:       '',
  hubMgr1:   '',
  hubMgr2:   '',
  courier1:  '',
  courier2:  '',
  courier3:  '',
  courier4:  '',
  customer1: '',
  customer2: '',
  customer3: '',
  customer4: '',
  customer5: '',

  // Courier profiles — resolved after upsert
  cpCourier1: '',
  cpCourier2: '',
  cpCourier3: '',
  cpCourier4: '',

  // Pricing rules (stable, upserted by id)
  prDefault:   'pr_default_logiflow1',
  prExpress:   'pr_express_logiflow2',
  prSameDay:   'pr_sameday_logiflo3',
  prFragile:   'pr_fragile_logiflo4',

  // Shipments (stable tracking numbers, upserted by trackingNumber)
  s1: '', s2: '', s3: '', s4: '', s5: '', s6: '', s7: '',
  s8: '', s9: '', s10: '', s11: '', s12: '', s13: '',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

async function hashDemoPassword(): Promise<string> {
  return argon2.hash(DEMO_PASSWORD, { type: argon2.argon2id });
}

function daysAgo(n: number): Date {
  const d = new Date(SEED_DATE);
  d.setDate(d.getDate() - n);
  return d;
}

function hoursAgo(n: number): Date {
  const d = new Date(SEED_DATE);
  d.setHours(d.getHours() - n);
  return d;
}

// ── Main seed function ────────────────────────────────────────────────────────

async function main() {
  console.log('🌱  LogiFlow demo seed starting…');
  console.log(`   Target: ${process.env.DATABASE_URL?.split('@')[1] ?? 'database'}`);
  console.log('   Password hash: computing…');

  const passwordHash = await hashDemoPassword();
  console.log('   Password hash: done ✓');

  // ── 1. Hubs ─────────────────────────────────────────────────────────────────
  console.log('\n📦  Seeding hubs…');

  // Define all major hubs across Bangladesh (8 divisions)
  const hubsData = [
    // Dhaka Division
    { name: 'Dhaka Central Hub', code: 'DHK-C', city: 'Dhaka', address: 'Tejgaon Industrial Area, Dhaka-1215', phone: '+8801700000001' },
    { name: 'Gazipur Hub', code: 'GAZ-H', city: 'Gazipur', address: 'Gazipur Chowrasta, Gazipur-1700', phone: '+8801700000002' },
    { name: 'Narayanganj Hub', code: 'NAR-H', city: 'Narayanganj', address: 'Chashara, Narayanganj-1400', phone: '+8801700000003' },
    { name: 'Tangail Hub', code: 'TAN-H', city: 'Tangail', address: 'Santosh, Tangail-1902', phone: '+8801700000004' },
    
    // Chattogram Division
    { name: 'Chattogram Port Hub', code: 'CTG-P', city: 'Chattogram', address: 'Agrabad Commercial Area, Chattogram-4100', phone: '+8801700000005' },
    { name: 'Cumilla Regional Hub', code: 'CML-R', city: 'Cumilla', address: 'Kandirpar, Cumilla-3500', phone: '+8801700000006' },
    { name: 'Cox\'s Bazar Hub', code: 'COX-H', city: 'Cox\'s Bazar', address: 'Kalatoli Road, Cox\'s Bazar-4700', phone: '+8801700000007' },
    { name: 'Feni Hub', code: 'FEN-H', city: 'Feni', address: 'Trunk Road, Feni-3900', phone: '+8801700000008' },
    
    // Rajshahi Division
    { name: 'Rajshahi Central Hub', code: 'RAJ-C', city: 'Rajshahi', address: 'Shaheb Bazar, Rajshahi-6100', phone: '+8801700000009' },
    { name: 'Bogura Hub', code: 'BOG-H', city: 'Bogura', address: 'Satmatha, Bogura-5800', phone: '+8801700000010' },
    { name: 'Pabna Hub', code: 'PAB-H', city: 'Pabna', address: 'Central Road, Pabna-6600', phone: '+8801700000011' },
    { name: 'Sirajganj Hub', code: 'SIR-H', city: 'Sirajganj', address: 'Station Road, Sirajganj-6700', phone: '+8801700000012' },
    
    // Khulna Division
    { name: 'Khulna Regional Hub', code: 'KHL-R', city: 'Khulna', address: 'Shibbari, Khulna-9100', phone: '+8801700000013' },
    { name: 'Jashore Hub', code: 'JAS-H', city: 'Jashore', address: 'Chowrasta, Jashore-7400', phone: '+8801700000014' },
    { name: 'Kushtia Hub', code: 'KUS-H', city: 'Kushtia', address: 'NS Road, Kushtia-7000', phone: '+8801700000015' },
    { name: 'Satkhira Hub', code: 'SAT-H', city: 'Satkhira', address: 'Town Center, Satkhira-9400', phone: '+8801700000016' },
    
    // Barishal Division
    { name: 'Barishal Central Hub', code: 'BAR-C', city: 'Barishal', address: 'Nathullabad, Barishal-8200', phone: '+8801700000017' },
    { name: 'Patuakhali Hub', code: 'PAT-H', city: 'Patuakhali', address: 'Sadar Road, Patuakhali-8600', phone: '+8801700000018' },
    { name: 'Bhola Hub', code: 'BHO-H', city: 'Bhola', address: 'Shahid Smriti Road, Bhola-8300', phone: '+8801700000019' },
    
    // Sylhet Division
    { name: 'Sylhet Regional Hub', code: 'SYL-R', city: 'Sylhet', address: 'Zindabazar, Sylhet-3100', phone: '+8801700000020' },
    { name: 'Moulvibazar Hub', code: 'MOU-H', city: 'Moulvibazar', address: 'Court Road, Moulvibazar-3200', phone: '+8801700000021' },
    { name: 'Habiganj Hub', code: 'HAB-H', city: 'Habiganj', address: 'Shaistaganj Road, Habiganj-3300', phone: '+8801700000022' },
    
    // Rangpur Division
    { name: 'Rangpur Central Hub', code: 'RAN-C', city: 'Rangpur', address: 'Station Road, Rangpur-5400', phone: '+8801700000023' },
    { name: 'Dinajpur Hub', code: 'DIN-H', city: 'Dinajpur', address: 'Nimtala, Dinajpur-5200', phone: '+8801700000024' },
    { name: 'Nilphamari Hub', code: 'NIL-H', city: 'Nilphamari', address: 'Syedpur Road, Nilphamari-5300', phone: '+8801700000025' },
    
    // Mymensingh Division
    { name: 'Mymensingh Regional Hub', code: 'MYM-R', city: 'Mymensingh', address: 'Charpara, Mymensingh-2200', phone: '+8801700000026' },
    { name: 'Jamalpur Hub', code: 'JAM-H', city: 'Jamalpur', address: 'Rail Gate, Jamalpur-2000', phone: '+8801700000027' },
    { name: 'Netrokona Hub', code: 'NET-H', city: 'Netrokona', address: 'Kendua Road, Netrokona-2400', phone: '+8801700000028' },
  ];

  const hubMap: Record<string, string> = {};
  
  for (const hub of hubsData) {
    const created = await prisma.hub.upsert({
      where: { name: hub.name },
      update: {},
      create: {
        name: hub.name,
        code: hub.code,
        address: hub.address,
        city: hub.city,
        phone: hub.phone,
        isActive: true,
        createdAt: daysAgo(60),
      },
      select: { id: true, code: true },
    });
    hubMap[hub.code] = created.id;
  }

  // Resolve hub IDs for backward compatibility
  IDS.hubDhaka   = hubMap['DHK-C'];
  IDS.hubCumilla = hubMap['CML-R'];
  IDS.hubCTG     = hubMap['CTG-P'];
  console.log('🗺️   Seeding zones…');

  // Define zones for all hubs (2-3 zones per major hub)
  const zonesData = [
    // Dhaka Division Zones
    { name: 'Dhaka North', code: 'ZN-DHK-N', hubCode: 'DHK-C', description: 'Uttara, Mirpur, Gulshan, Banani' },
    { name: 'Dhaka South', code: 'ZN-DHK-S', hubCode: 'DHK-C', description: 'Old Dhaka, Sadarghat, Dhanmondi, Mohammadpur' },
    { name: 'Dhaka East', code: 'ZN-DHK-E', hubCode: 'DHK-C', description: 'Badda, Rampura, Khilgaon, Motijheel' },
    { name: 'Gazipur Main', code: 'ZN-GAZ-M', hubCode: 'GAZ-H', description: 'Gazipur city and industrial area' },
    { name: 'Narayanganj Main', code: 'ZN-NAR-M', hubCode: 'NAR-H', description: 'Narayanganj city and Rupganj' },
    { name: 'Tangail Main', code: 'ZN-TAN-M', hubCode: 'TAN-H', description: 'Tangail city and surrounding areas' },
    
    // Chattogram Division Zones
    { name: 'Chattogram Port Zone', code: 'ZN-CTG-P', hubCode: 'CTG-P', description: 'Port area, Agrabad, Patenga' },
    { name: 'Chattogram City', code: 'ZN-CTG-C', hubCode: 'CTG-P', description: 'Nasirabad, GEC, Khulshi, Halishahar' },
    { name: 'Chattogram North', code: 'ZN-CTG-N', hubCode: 'CTG-P', description: 'Panchlaish, Bayezid, Chittagong University' },
    { name: 'Cumilla Main', code: 'ZN-CML-M', hubCode: 'CML-R', description: 'Cumilla city and suburbs' },
    { name: 'Cox\'s Bazar Main', code: 'ZN-COX-M', hubCode: 'COX-H', description: 'Cox\'s Bazar city and beach area' },
    { name: 'Feni Main', code: 'ZN-FEN-M', hubCode: 'FEN-H', description: 'Feni city and surrounding areas' },
    
    // Rajshahi Division Zones
    { name: 'Rajshahi City', code: 'ZN-RAJ-C', hubCode: 'RAJ-C', description: 'Rajshahi city center and university area' },
    { name: 'Rajshahi Metro', code: 'ZN-RAJ-M', hubCode: 'RAJ-C', description: 'Rajshahi metro and suburban areas' },
    { name: 'Bogura Main', code: 'ZN-BOG-M', hubCode: 'BOG-H', description: 'Bogura city and industrial zone' },
    { name: 'Pabna Main', code: 'ZN-PAB-M', hubCode: 'PAB-H', description: 'Pabna city and surrounding areas' },
    { name: 'Sirajganj Main', code: 'ZN-SIR-M', hubCode: 'SIR-H', description: 'Sirajganj city and port area' },
    
    // Khulna Division Zones
    { name: 'Khulna City', code: 'ZN-KHL-C', hubCode: 'KHL-R', description: 'Khulna city center and Shipyard' },
    { name: 'Khulna Metro', code: 'ZN-KHL-M', hubCode: 'KHL-R', description: 'Khulna metro and suburban areas' },
    { name: 'Jashore Main', code: 'ZN-JAS-M', hubCode: 'JAS-H', description: 'Jashore city and surrounding areas' },
    { name: 'Kushtia Main', code: 'ZN-KUS-M', hubCode: 'KUS-H', description: 'Kushtia city and university area' },
    { name: 'Satkhira Main', code: 'ZN-SAT-M', hubCode: 'SAT-H', description: 'Satkhira city and border area' },
    
    // Barishal Division Zones
    { name: 'Barishal City', code: 'ZN-BAR-C', hubCode: 'BAR-C', description: 'Barishal city and port area' },
    { name: 'Barishal Metro', code: 'ZN-BAR-M', hubCode: 'BAR-C', description: 'Barishal metro and surrounding' },
    { name: 'Patuakhali Main', code: 'ZN-PAT-M', hubCode: 'PAT-H', description: 'Patuakhali city and coastal area' },
    { name: 'Bhola Main', code: 'ZN-BHO-M', hubCode: 'BHO-H', description: 'Bhola island and ferry terminal' },
    
    // Sylhet Division Zones
    { name: 'Sylhet City', code: 'ZN-SYL-C', hubCode: 'SYL-R', description: 'Sylhet city center and Osmani airport' },
    { name: 'Sylhet Metro', code: 'ZN-SYL-M', hubCode: 'SYL-R', description: 'Sylhet metro and tea garden areas' },
    { name: 'Moulvibazar Main', code: 'ZN-MOU-M', hubCode: 'MOU-H', description: 'Moulvibazar city and tea estates' },
    { name: 'Habiganj Main', code: 'ZN-HAB-M', hubCode: 'HAB-H', description: 'Habiganj city and surrounding areas' },
    
    // Rangpur Division Zones
    { name: 'Rangpur City', code: 'ZN-RAN-C', hubCode: 'RAN-C', description: 'Rangpur city center and Carmichael College area' },
    { name: 'Rangpur Metro', code: 'ZN-RAN-M', hubCode: 'RAN-C', description: 'Rangpur metro and suburban areas' },
    { name: 'Dinajpur Main', code: 'ZN-DIN-M', hubCode: 'DIN-H', description: 'Dinajpur city and surrounding areas' },
    { name: 'Nilphamari Main', code: 'ZN-NIL-M', hubCode: 'NIL-H', description: 'Nilphamari city and border area' },
    
    // Mymensingh Division Zones
    { name: 'Mymensingh City', code: 'ZN-MYM-C', hubCode: 'MYM-R', description: 'Mymensingh city and university area' },
    { name: 'Mymensingh Metro', code: 'ZN-MYM-M', hubCode: 'MYM-R', description: 'Mymensingh metro and surrounding' },
    { name: 'Jamalpur Main', code: 'ZN-JAM-M', hubCode: 'JAM-H', description: 'Jamalpur city and riverside area' },
    { name: 'Netrokona Main', code: 'ZN-NET-M', hubCode: 'NET-H', description: 'Netrokona city and haor areas' },
  ];

  for (const z of zonesData) {
    const zone = await prisma.zone.upsert({
      where: { code: z.code },
      update: {},
      create: { 
        name: z.name, 
        code: z.code, 
        hubId: hubMap[z.hubCode], 
        description: z.description, 
        isActive: true 
      },
      select: { id: true, code: true },
    });
    
    // Resolve zone IDs for backward compatibility
    if (z.code === 'ZN-DHK-N') IDS.zoneDhakaNorth  = zone.id;
    if (z.code === 'ZN-DHK-S') IDS.zoneDhakaSouth  = zone.id;
    if (z.code === 'ZN-CML-M') IDS.zoneCumillaMain = zone.id;
    if (z.code === 'ZN-CTG-P') IDS.zoneCTGPort     = zone.id;
    if (z.code === 'ZN-CTG-C') IDS.zoneCTGCity     = zone.id;
  }

  console.log(`   ✓ Created ${hubsData.length} hubs and ${zonesData.length} zones`);

  // ── 3. Users ─────────────────────────────────────────────────────────────────
  console.log('👤  Seeding users…');

  const usersData = [
    { firstName: 'Admin',    lastName: 'LogiFlow',   email: 'admin@demo.logiflow.app',     role: 'ADMIN' as const },
    { firstName: 'Nadia',    lastName: 'Rahman',     email: 'ops@demo.logiflow.app',        role: 'OPERATIONS_MANAGER' as const },
    { firstName: 'Karim',    lastName: 'Hussain',    email: 'hub.dhaka@demo.logiflow.app',  role: 'HUB_MANAGER' as const },
    { firstName: 'Dilruba',  lastName: 'Akhter',     email: 'hub.ctg@demo.logiflow.app',   role: 'HUB_MANAGER' as const },
    { firstName: 'Rafiq',    lastName: 'Islam',      email: 'courier1@demo.logiflow.app',  role: 'COURIER' as const, phone: '01811000001' },
    { firstName: 'Salam',    lastName: 'Mia',        email: 'courier2@demo.logiflow.app',  role: 'COURIER' as const, phone: '01811000002' },
    { firstName: 'Jakir',    lastName: 'Hossain',    email: 'courier3@demo.logiflow.app',  role: 'COURIER' as const, phone: '01811000003' },
    { firstName: 'Mitu',     lastName: 'Begum',      email: 'courier4@demo.logiflow.app',  role: 'COURIER' as const, phone: '01811000004' },
    { firstName: 'Arif',     lastName: 'Hasan',      email: 'customer1@demo.logiflow.app', role: 'CUSTOMER' as const, phone: '01911000001' },
    { firstName: 'Mitu',     lastName: 'Khatun',     email: 'customer2@demo.logiflow.app', role: 'CUSTOMER' as const, phone: '01911000002' },
    { firstName: 'Rubel',    lastName: 'Chowdhury',  email: 'customer3@demo.logiflow.app', role: 'CUSTOMER' as const, phone: '01911000003' },
    { firstName: 'Sonia',    lastName: 'Islam',      email: 'customer4@demo.logiflow.app', role: 'CUSTOMER' as const, phone: '01911000004' },
    { firstName: 'Tarek',    lastName: 'Ahmed',      email: 'customer5@demo.logiflow.app', role: 'CUSTOMER' as const, phone: '01911000005' },
  ];

  for (const u of usersData) {
    const created = await prisma.user.upsert({
      where: { email: u.email },
      update: { passwordHash },
      create: {
        email: u.email, passwordHash,
        firstName: u.firstName, lastName: u.lastName,
        phone: (u as { phone?: string }).phone ?? null,
        role: u.role, isEmailVerified: true, isActive: true, createdAt: daysAgo(30),
      },
      select: { id: true, email: true },
    });
    // Write actual DB id back into IDS so downstream seeds use the correct FK
    switch (u.email) {
      case 'admin@demo.logiflow.app':          IDS.admin     = created.id; break;
      case 'ops@demo.logiflow.app':            IDS.ops       = created.id; break;
      case 'hub.dhaka@demo.logiflow.app':      IDS.hubMgr1   = created.id; break;
      case 'hub.ctg@demo.logiflow.app':        IDS.hubMgr2   = created.id; break;
      case 'courier1@demo.logiflow.app':       IDS.courier1  = created.id; break;
      case 'courier2@demo.logiflow.app':       IDS.courier2  = created.id; break;
      case 'courier3@demo.logiflow.app':       IDS.courier3  = created.id; break;
      case 'courier4@demo.logiflow.app':       IDS.courier4  = created.id; break;
      case 'customer1@demo.logiflow.app':      IDS.customer1 = created.id; break;
      case 'customer2@demo.logiflow.app':      IDS.customer2 = created.id; break;
      case 'customer3@demo.logiflow.app':      IDS.customer3 = created.id; break;
      case 'customer4@demo.logiflow.app':      IDS.customer4 = created.id; break;
      case 'customer5@demo.logiflow.app':      IDS.customer5 = created.id; break;
    }
  }

  // ── 4. Role profiles ──────────────────────────────────────────────────────────
  console.log('🔗  Seeding role profiles…');

  // Customer profiles
  for (const [id, address, city] of [
    [IDS.customer1, 'House 5, Road 12, Dhanmondi', 'Dhaka'],
    [IDS.customer2, 'Flat 3B, Mirpur-10', 'Dhaka'],
    [IDS.customer3, 'Panchlaish, Chattogram', 'Chattogram'],
    [IDS.customer4, 'Kotwali, Cumilla', 'Cumilla'],
    [IDS.customer5, 'Gulshan Avenue, Dhaka', 'Dhaka'],
  ] as [string, string, string][]) {
    await prisma.customerProfile.upsert({
      where: { userId: id },
      update: {},
      create: { userId: id, defaultAddress: address, city, postalCode: '1200' },
    });
  }

  // Courier profiles
  const courierProfilesData = [
    { userId: IDS.courier1, hubId: IDS.hubDhaka, vehicleType: 'Motorcycle', vehicleNumber: 'Dhaka Metro GA-11-1234', availability: 'AVAILABLE' as const, totalDeliveries: 47 },
    { userId: IDS.courier2, hubId: IDS.hubDhaka, vehicleType: 'Motorcycle', vehicleNumber: 'Dhaka Metro GA-11-5678', availability: 'AVAILABLE' as const, totalDeliveries: 23 },
    { userId: IDS.courier3, hubId: IDS.hubCTG,   vehicleType: 'Bicycle',    vehicleNumber: 'CTG-BC-0001',           availability: 'AVAILABLE' as const, totalDeliveries: 12 },
    { userId: IDS.courier4, hubId: IDS.hubCTG,   vehicleType: 'Motorcycle', vehicleNumber: 'CTG Metro CHA-11-9012', availability: 'AVAILABLE' as const, totalDeliveries: 31 },
  ];

  for (const cp of courierProfilesData) {
    const created = await prisma.courierProfile.upsert({
      where: { userId: cp.userId },
      update: { totalDeliveries: cp.totalDeliveries },
      create: cp,
      select: { id: true, userId: true },
    });
    if (cp.userId === IDS.courier1) IDS.cpCourier1 = created.id;
    if (cp.userId === IDS.courier2) IDS.cpCourier2 = created.id;
    if (cp.userId === IDS.courier3) IDS.cpCourier3 = created.id;
    if (cp.userId === IDS.courier4) IDS.cpCourier4 = created.id;
  }

  // Hub manager profiles
  await prisma.hubManagerProfile.upsert({
    where: { userId: IDS.hubMgr1 },
    update: {},
    create: { userId: IDS.hubMgr1, hubId: IDS.hubDhaka },
  });

  await prisma.hubManagerProfile.upsert({
    where: { userId: IDS.hubMgr2 },
    update: {},
    create: { userId: IDS.hubMgr2, hubId: IDS.hubCTG },
  });

  // ── 5. Pricing rules ──────────────────────────────────────────────────────────
  console.log('💰  Seeding pricing rules…');

  await prisma.pricingRule.upsert({
    where: { id: IDS.prDefault },
    update: {},
    create: {
      id: IDS.prDefault,
      name: 'Standard Default Rate',
      deliveryType: null, parcelType: null,
      originZoneId: null, destinationZoneId: null,
      basePrice: 80.00, pricePerKg: 15.00, baseWeightKg: 1.0,
      zoneSurcharge: 0, deliveryTypeSurcharge: 0,
      isDefault: true, isActive: true,
    },
  });

  await prisma.pricingRule.upsert({
    where: { id: IDS.prExpress },
    update: {},
    create: {
      id: IDS.prExpress,
      name: 'Express Surcharge',
      deliveryType: 'EXPRESS', parcelType: null,
      originZoneId: null, destinationZoneId: null,
      basePrice: 80.00, pricePerKg: 15.00, baseWeightKg: 1.0,
      zoneSurcharge: 0, deliveryTypeSurcharge: 50.00,
      isDefault: false, isActive: true,
    },
  });

  await prisma.pricingRule.upsert({
    where: { id: IDS.prSameDay },
    update: {},
    create: {
      id: IDS.prSameDay,
      name: 'Same Day Surcharge',
      deliveryType: 'SAME_DAY', parcelType: null,
      originZoneId: null, destinationZoneId: null,
      basePrice: 80.00, pricePerKg: 15.00, baseWeightKg: 1.0,
      zoneSurcharge: 0, deliveryTypeSurcharge: 120.00,
      isDefault: false, isActive: true,
    },
  });

  await prisma.pricingRule.upsert({
    where: { id: IDS.prFragile },
    update: {},
    create: {
      id: IDS.prFragile,
      name: 'Fragile Item Premium',
      deliveryType: null, parcelType: 'FRAGILE',
      originZoneId: null, destinationZoneId: null,
      basePrice: 100.00, pricePerKg: 20.00, baseWeightKg: 1.0,
      zoneSurcharge: 30.00, deliveryTypeSurcharge: 0,
      isDefault: false, isActive: true,
    },
  });

  // ── 6. Shipments ──────────────────────────────────────────────────────────────
  console.log('📬  Seeding shipments…');

  type ShipmentSeed = {
    trackingNumber: string;
    customerId: string;
    status: string;
    paymentStatus: string;
    senderName: string; senderPhone: string; senderAddress: string; senderCity: string;
    originZoneId: string;
    recipientName: string; recipientPhone: string; recipientAddress: string; recipientCity: string;
    destinationZoneId: string;
    deliveryType: string; parcelType: string;
    declaredWeightKg: number;
    price: number;
    description?: string;
    currentHubId?: string;
    deliveryAttemptCount?: number;
    deliveredAt?: Date;
    cancelledAt?: Date;
    cancellationReason?: string;
    createdAt: Date;
    updatedAt: Date;
  };

  const shipmentsData: ShipmentSeed[] = [
    // CREATED — awaiting payment
    {
      trackingNumber: 'LF-20270901-DEMO0001',
      customerId: IDS.customer1, status: 'CREATED', paymentStatus: 'PENDING',
      senderName: 'Arif Hasan', senderPhone: '01911000001', senderAddress: 'House 5 Road 12 Dhanmondi', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaSouth,
      recipientName: 'Rubel Chowdhury', recipientPhone: '01911000003', recipientAddress: 'Panchlaish Chattogram', recipientCity: 'Chattogram', destinationZoneId: IDS.zoneCTGCity,
      deliveryType: 'STANDARD', parcelType: 'REGULAR', declaredWeightKg: 2.0, price: 110.00,
      description: 'Books and stationery',
      createdAt: daysAgo(3), updatedAt: daysAgo(3),
    },
    // PICKUP_REQUESTED — payment done
    {
      trackingNumber: 'LF-20270901-DEMO0002',
      customerId: IDS.customer2, status: 'PICKUP_REQUESTED', paymentStatus: 'COMPLETED',
      senderName: 'Mitu Khatun', senderPhone: '01911000002', senderAddress: 'Mirpur-10 Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Tarek Ahmed', recipientPhone: '01911000005', recipientAddress: 'Gulshan Ave Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'EXPRESS', parcelType: 'REGULAR', declaredWeightKg: 0.5, price: 130.00,
      description: 'Mobile phone accessories',
      createdAt: daysAgo(4), updatedAt: daysAgo(2),
    },
    // ASSIGNED — courier assigned
    {
      trackingNumber: 'LF-20270901-DEMO0003',
      customerId: IDS.customer3, status: 'ASSIGNED', paymentStatus: 'COMPLETED',
      senderName: 'Rubel Chowdhury', senderPhone: '01911000003', senderAddress: 'Nasirabad Chattogram', senderCity: 'Chattogram', originZoneId: IDS.zoneCTGCity,
      recipientName: 'Sonia Islam', recipientPhone: '01911000004', recipientAddress: 'Kotwali Cumilla', recipientCity: 'Cumilla', destinationZoneId: IDS.zoneCumillaMain,
      deliveryType: 'STANDARD', parcelType: 'FRAGILE', declaredWeightKg: 1.5, price: 150.00,
      description: 'Ceramic gifts',
      createdAt: daysAgo(5), updatedAt: daysAgo(1),
    },
    // PICKED_UP
    {
      trackingNumber: 'LF-20270901-DEMO0004',
      customerId: IDS.customer1, status: 'PICKED_UP', paymentStatus: 'COMPLETED',
      senderName: 'Arif Hasan', senderPhone: '01911000001', senderAddress: 'Dhanmondi Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaSouth,
      recipientName: 'Karim Hussain', recipientPhone: '01711000001', recipientAddress: 'Tejgaon Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'SAME_DAY', parcelType: 'DOCUMENT', declaredWeightKg: 0.3, price: 200.00,
      description: 'Legal documents',
      createdAt: daysAgo(1), updatedAt: hoursAgo(4),
    },
    // IN_TRANSIT (hub-to-hub)
    {
      trackingNumber: 'LF-20270901-DEMO0005',
      customerId: IDS.customer4, status: 'IN_TRANSIT', paymentStatus: 'COMPLETED',
      senderName: 'Sonia Islam', senderPhone: '01911000004', senderAddress: 'Kotwali Cumilla', senderCity: 'Cumilla', originZoneId: IDS.zoneCumillaMain,
      recipientName: 'Mitu Khatun', recipientPhone: '01911000002', recipientAddress: 'Mirpur Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'STANDARD', parcelType: 'REGULAR', declaredWeightKg: 3.0, price: 125.00,
      description: 'Clothing items',
      createdAt: daysAgo(6), updatedAt: daysAgo(2),
    },
    // AT_DESTINATION_HUB
    {
      trackingNumber: 'LF-20270901-DEMO0006',
      customerId: IDS.customer5, status: 'AT_DESTINATION_HUB', paymentStatus: 'COMPLETED',
      senderName: 'Tarek Ahmed', senderPhone: '01911000005', senderAddress: 'Gulshan Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Dilruba Akhter', recipientPhone: '01711000002', recipientAddress: 'Agrabad Chattogram', recipientCity: 'Chattogram', destinationZoneId: IDS.zoneCTGPort,
      deliveryType: 'EXPRESS', parcelType: 'OVERSIZED', declaredWeightKg: 8.0, price: 280.00,
      description: 'Electronics equipment',
      currentHubId: IDS.hubCTG,
      createdAt: daysAgo(7), updatedAt: daysAgo(1),
    },
    // OUT_FOR_DELIVERY
    {
      trackingNumber: 'LF-20270901-DEMO0007',
      customerId: IDS.customer2, status: 'OUT_FOR_DELIVERY', paymentStatus: 'COMPLETED',
      senderName: 'Mitu Khatun', senderPhone: '01911000002', senderAddress: 'Mirpur Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Arif Hasan', recipientPhone: '01911000001', recipientAddress: 'Dhanmondi Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaSouth,
      deliveryType: 'STANDARD', parcelType: 'REGULAR', declaredWeightKg: 1.2, price: 95.00,
      description: 'Household items',
      createdAt: daysAgo(8), updatedAt: hoursAgo(2),
    },
    // DELIVERED
    {
      trackingNumber: 'LF-20270901-DEMO0008',
      customerId: IDS.customer3, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Rubel Chowdhury', senderPhone: '01911000003', senderAddress: 'Panchlaish CTG', senderCity: 'Chattogram', originZoneId: IDS.zoneCTGCity,
      recipientName: 'Sonia Islam', recipientPhone: '01911000004', recipientAddress: 'Kotwali Cumilla', recipientCity: 'Cumilla', destinationZoneId: IDS.zoneCumillaMain,
      deliveryType: 'STANDARD', parcelType: 'REGULAR', declaredWeightKg: 2.5, price: 120.00,
      description: 'Food items',
      deliveredAt: daysAgo(1),
      createdAt: daysAgo(10), updatedAt: daysAgo(1),
    },
    // DELIVERY_FAILED
    {
      trackingNumber: 'LF-20270901-DEMO0009',
      customerId: IDS.customer4, status: 'DELIVERY_FAILED', paymentStatus: 'COMPLETED',
      senderName: 'Sonia Islam', senderPhone: '01911000004', senderAddress: 'Cumilla', senderCity: 'Cumilla', originZoneId: IDS.zoneCumillaMain,
      recipientName: 'Tarek Ahmed', recipientPhone: '01911000005', recipientAddress: 'Gulshan Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'STANDARD', parcelType: 'REGULAR', declaredWeightKg: 1.0, price: 90.00,
      description: 'Medicines',
      deliveryAttemptCount: 1,
      createdAt: daysAgo(12), updatedAt: daysAgo(2),
    },
    // CANCELLED
    {
      trackingNumber: 'LF-20270901-DEMO0010',
      customerId: IDS.customer1, status: 'CANCELLED', paymentStatus: 'PENDING',
      senderName: 'Arif Hasan', senderPhone: '01911000001', senderAddress: 'Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaSouth,
      recipientName: 'Mitu Khatun', recipientPhone: '01911000002', recipientAddress: 'Mirpur Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'STANDARD', parcelType: 'DOCUMENT', declaredWeightKg: 0.2, price: 80.00,
      cancelledAt: daysAgo(5),
      cancellationReason: 'Changed my mind — demo cancellation',
      createdAt: daysAgo(15), updatedAt: daysAgo(5),
    },
    // RETURN_INITIATED
    {
      trackingNumber: 'LF-20270901-DEMO0011',
      customerId: IDS.customer5, status: 'RETURN_INITIATED', paymentStatus: 'COMPLETED',
      senderName: 'Tarek Ahmed', senderPhone: '01911000005', senderAddress: 'Gulshan Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Rubel Chowdhury', recipientPhone: '01911000003', recipientAddress: 'Chattogram', recipientCity: 'Chattogram', destinationZoneId: IDS.zoneCTGCity,
      deliveryType: 'STANDARD', parcelType: 'FRAGILE', declaredWeightKg: 2.0, price: 150.00,
      description: 'Glass items — returned due to breakage',
      deliveryAttemptCount: 2,
      createdAt: daysAgo(14), updatedAt: daysAgo(3),
    },
    // Additional CREATED shipments for pagination demos
    {
      trackingNumber: 'LF-20270901-DEMO0012',
      customerId: IDS.customer2, status: 'CREATED', paymentStatus: 'PENDING',
      senderName: 'Mitu Khatun', senderPhone: '01911000002', senderAddress: 'Mirpur Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Arif Hasan', recipientPhone: '01911000001', recipientAddress: 'Dhanmondi Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaSouth,
      deliveryType: 'EXPRESS', parcelType: 'REGULAR', declaredWeightKg: 1.5, price: 130.00,
      createdAt: daysAgo(2), updatedAt: daysAgo(2),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0013',
      customerId: IDS.customer3, status: 'CREATED', paymentStatus: 'PENDING',
      senderName: 'Rubel Chowdhury', senderPhone: '01911000003', senderAddress: 'Panchlaish CTG', senderCity: 'Chattogram', originZoneId: IDS.zoneCTGCity,
      recipientName: 'Tarek Ahmed', recipientPhone: '01911000005', recipientAddress: 'Gulshan Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'STANDARD', parcelType: 'REGULAR', declaredWeightKg: 4.0, price: 140.00,
      createdAt: daysAgo(1), updatedAt: daysAgo(1),
    },
  ];

  for (const s of shipmentsData) {
    const shipment = await prisma.shipment.upsert({
      where: { trackingNumber: s.trackingNumber },
      update: { status: s.status as never, updatedAt: s.updatedAt },
      create: {
        trackingNumber: s.trackingNumber,
        customerId: s.customerId,
        status: s.status as never,
        paymentStatus: s.paymentStatus as never,
        senderName: s.senderName, senderPhone: s.senderPhone,
        senderAddress: s.senderAddress, senderCity: s.senderCity,
        originZoneId: s.originZoneId,
        recipientName: s.recipientName, recipientPhone: s.recipientPhone,
        recipientAddress: s.recipientAddress, recipientCity: s.recipientCity,
        destinationZoneId: s.destinationZoneId,
        deliveryType: s.deliveryType as never,
        parcelType: s.parcelType as never,
        declaredWeightKg: s.declaredWeightKg,
        price: s.price,
        description: s.description,
        currentHubId: s.currentHubId,
        deliveryAttemptCount: s.deliveryAttemptCount ?? 0,
        deliveredAt: s.deliveredAt,
        cancelledAt: s.cancelledAt,
        cancellationReason: s.cancellationReason,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      },
      select: { id: true, trackingNumber: true },
    });
    // Resolve shipment IDs back into IDS
    switch (s.trackingNumber) {
      case 'LF-20270901-DEMO0001': IDS.s1  = shipment.id; break;
      case 'LF-20270901-DEMO0002': IDS.s2  = shipment.id; break;
      case 'LF-20270901-DEMO0003': IDS.s3  = shipment.id; break;
      case 'LF-20270901-DEMO0004': IDS.s4  = shipment.id; break;
      case 'LF-20270901-DEMO0005': IDS.s5  = shipment.id; break;
      case 'LF-20270901-DEMO0006': IDS.s6  = shipment.id; break;
      case 'LF-20270901-DEMO0007': IDS.s7  = shipment.id; break;
      case 'LF-20270901-DEMO0008': IDS.s8  = shipment.id; break;
      case 'LF-20270901-DEMO0009': IDS.s9  = shipment.id; break;
      case 'LF-20270901-DEMO0010': IDS.s10 = shipment.id; break;
      case 'LF-20270901-DEMO0011': IDS.s11 = shipment.id; break;
      case 'LF-20270901-DEMO0012': IDS.s12 = shipment.id; break;
      case 'LF-20270901-DEMO0013': IDS.s13 = shipment.id; break;
    }
  }

  // ── 7. Shipment items ─────────────────────────────────────────────────────────
  console.log('📦  Seeding shipment items…');

  const itemsData = [
    { shipmentId: IDS.s1, description: 'Textbooks', weightKg: 1.5, quantity: 3 },
    { shipmentId: IDS.s1, description: 'Notebooks', weightKg: 0.5, quantity: 5 },
    { shipmentId: IDS.s2, description: 'Phone case', weightKg: 0.1, quantity: 1 },
    { shipmentId: IDS.s2, description: 'Charger', weightKg: 0.4, quantity: 1 },
    { shipmentId: IDS.s3, description: 'Ceramic vase', weightKg: 1.5, quantity: 1, parcelType: 'FRAGILE' as const },
    { shipmentId: IDS.s4, description: 'Legal contract', weightKg: 0.3, quantity: 1, parcelType: 'DOCUMENT' as const },
    { shipmentId: IDS.s5, description: 'T-shirts', weightKg: 1.0, quantity: 3 },
    { shipmentId: IDS.s5, description: 'Trousers', weightKg: 2.0, quantity: 2 },
    { shipmentId: IDS.s6, description: 'Laptop', weightKg: 2.5, quantity: 1, parcelType: 'FRAGILE' as const },
    { shipmentId: IDS.s6, description: 'Monitor', weightKg: 5.5, quantity: 1, parcelType: 'FRAGILE' as const },
    { shipmentId: IDS.s7, description: 'Kitchen utensils', weightKg: 1.2, quantity: 1 },
    { shipmentId: IDS.s8, description: 'Dried fish', weightKg: 2.5, quantity: 1 },
    { shipmentId: IDS.s9, description: 'Medicine box', weightKg: 1.0, quantity: 1 },
    { shipmentId: IDS.s10, description: 'Invoice', weightKg: 0.2, quantity: 1, parcelType: 'DOCUMENT' as const },
    { shipmentId: IDS.s11, description: 'Glass frame', weightKg: 2.0, quantity: 1, parcelType: 'FRAGILE' as const },
    { shipmentId: IDS.s12, description: 'Clothing bundle', weightKg: 1.5, quantity: 1 },
    { shipmentId: IDS.s13, description: 'Electronics parts', weightKg: 4.0, quantity: 1 },
  ];

  await prisma.shipmentItem.createMany({
    data: itemsData.map(item => ({
      ...item,
      parcelType: item.parcelType ?? 'REGULAR',
    })),
    skipDuplicates: true,
  });

  // ── 8. Tracking events ────────────────────────────────────────────────────────
  console.log('📡  Seeding tracking events…');

  const trackingEventsData = [
    // s1 CREATED
    { shipmentId: IDS.s1, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer1, createdAt: daysAgo(3) },
    // s2 flow
    { shipmentId: IDS.s2, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer2, createdAt: daysAgo(4) },
    { shipmentId: IDS.s2, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer2, createdAt: daysAgo(3) },
    // s3 flow
    { shipmentId: IDS.s3, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer3, createdAt: daysAgo(5) },
    { shipmentId: IDS.s3, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer3, createdAt: daysAgo(4) },
    { shipmentId: IDS.s3, status: 'ASSIGNED', description: 'Courier assigned for pickup', actorId: IDS.ops, createdAt: daysAgo(3) },
    // s4 flow
    { shipmentId: IDS.s4, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer1, createdAt: daysAgo(1) },
    { shipmentId: IDS.s4, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer1, createdAt: hoursAgo(10) },
    { shipmentId: IDS.s4, status: 'ASSIGNED', description: 'Courier assigned for pickup', actorId: IDS.ops, createdAt: hoursAgo(8) },
    { shipmentId: IDS.s4, status: 'PICKED_UP', description: 'Parcel picked up by courier', actorId: IDS.courier1, createdAt: hoursAgo(4) },
    // s5 flow
    { shipmentId: IDS.s5, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer4, createdAt: daysAgo(6) },
    { shipmentId: IDS.s5, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer4, createdAt: daysAgo(5) },
    { shipmentId: IDS.s5, status: 'ASSIGNED', description: 'Courier assigned for pickup', actorId: IDS.ops, createdAt: daysAgo(4) },
    { shipmentId: IDS.s5, status: 'PICKED_UP', description: 'Parcel picked up', actorId: IDS.courier3, createdAt: daysAgo(4) },
    { shipmentId: IDS.s5, status: 'AT_ORIGIN_HUB', description: 'Arrived at Cumilla Regional Hub', actorId: IDS.hubMgr2, location: 'Cumilla Regional Hub', createdAt: daysAgo(3) },
    { shipmentId: IDS.s5, status: 'IN_TRANSIT', description: 'Dispatched to Dhaka Central Hub', actorId: IDS.hubMgr1, createdAt: daysAgo(2) },
    // s6 flow
    { shipmentId: IDS.s6, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer5, createdAt: daysAgo(7) },
    { shipmentId: IDS.s6, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer5, createdAt: daysAgo(6) },
    { shipmentId: IDS.s6, status: 'ASSIGNED', description: 'Courier assigned for pickup', actorId: IDS.ops, createdAt: daysAgo(5) },
    { shipmentId: IDS.s6, status: 'PICKED_UP', description: 'Parcel picked up', actorId: IDS.courier1, createdAt: daysAgo(5) },
    { shipmentId: IDS.s6, status: 'AT_ORIGIN_HUB', description: 'Arrived at Dhaka Central Hub', actorId: IDS.hubMgr1, location: 'Dhaka Central Hub', createdAt: daysAgo(4) },
    { shipmentId: IDS.s6, status: 'IN_TRANSIT', description: 'Dispatched to Chattogram Port Hub', actorId: IDS.hubMgr1, createdAt: daysAgo(3) },
    { shipmentId: IDS.s6, status: 'AT_DESTINATION_HUB', description: 'Arrived at Chattogram Port Hub', actorId: IDS.hubMgr2, location: 'Chattogram Port Hub', createdAt: daysAgo(1) },
    // s7 flow
    { shipmentId: IDS.s7, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer2, createdAt: daysAgo(8) },
    { shipmentId: IDS.s7, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer2, createdAt: daysAgo(7) },
    { shipmentId: IDS.s7, status: 'ASSIGNED', description: 'Courier assigned for pickup', actorId: IDS.ops, createdAt: daysAgo(6) },
    { shipmentId: IDS.s7, status: 'PICKED_UP', description: 'Parcel picked up', actorId: IDS.courier2, createdAt: daysAgo(6) },
    { shipmentId: IDS.s7, status: 'AT_ORIGIN_HUB', description: 'Arrived at Dhaka Central Hub', actorId: IDS.hubMgr1, location: 'Dhaka Central Hub', createdAt: daysAgo(5) },
    { shipmentId: IDS.s7, status: 'AT_DESTINATION_HUB', description: 'Arrived at destination hub', actorId: IDS.hubMgr1, location: 'Dhaka Central Hub', createdAt: daysAgo(3) },
    { shipmentId: IDS.s7, status: 'OUT_FOR_DELIVERY', description: 'Courier assigned for delivery', actorId: IDS.ops, createdAt: hoursAgo(2) },
    // s8 — DELIVERED
    { shipmentId: IDS.s8, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer3, createdAt: daysAgo(10) },
    { shipmentId: IDS.s8, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer3, createdAt: daysAgo(9) },
    { shipmentId: IDS.s8, status: 'ASSIGNED', description: 'Courier assigned for pickup', actorId: IDS.ops, createdAt: daysAgo(8) },
    { shipmentId: IDS.s8, status: 'PICKED_UP', description: 'Parcel picked up', actorId: IDS.courier3, createdAt: daysAgo(8) },
    { shipmentId: IDS.s8, status: 'AT_ORIGIN_HUB', description: 'Arrived at Chattogram Port Hub', actorId: IDS.hubMgr2, location: 'Chattogram Port Hub', createdAt: daysAgo(7) },
    { shipmentId: IDS.s8, status: 'IN_TRANSIT', description: 'Dispatched to Cumilla Regional Hub', actorId: IDS.hubMgr2, createdAt: daysAgo(5) },
    { shipmentId: IDS.s8, status: 'AT_DESTINATION_HUB', description: 'Arrived at Cumilla Regional Hub', actorId: IDS.hubMgr2, location: 'Cumilla Regional Hub', createdAt: daysAgo(3) },
    { shipmentId: IDS.s8, status: 'OUT_FOR_DELIVERY', description: 'Out for delivery', actorId: IDS.ops, createdAt: daysAgo(2) },
    { shipmentId: IDS.s8, status: 'DELIVERED', description: 'Parcel delivered successfully', actorId: IDS.courier4, createdAt: daysAgo(1) },
    // s9 — DELIVERY_FAILED
    { shipmentId: IDS.s9, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer4, createdAt: daysAgo(12) },
    { shipmentId: IDS.s9, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer4, createdAt: daysAgo(11) },
    { shipmentId: IDS.s9, status: 'ASSIGNED', description: 'Courier assigned for pickup', actorId: IDS.ops, createdAt: daysAgo(10) },
    { shipmentId: IDS.s9, status: 'PICKED_UP', description: 'Parcel picked up', actorId: IDS.courier4, createdAt: daysAgo(10) },
    { shipmentId: IDS.s9, status: 'AT_ORIGIN_HUB', description: 'Arrived at hub', actorId: IDS.hubMgr2, location: 'Cumilla Regional Hub', createdAt: daysAgo(8) },
    { shipmentId: IDS.s9, status: 'AT_DESTINATION_HUB', description: 'Arrived at destination hub', actorId: IDS.hubMgr1, location: 'Dhaka Central Hub', createdAt: daysAgo(5) },
    { shipmentId: IDS.s9, status: 'OUT_FOR_DELIVERY', description: 'Out for delivery', actorId: IDS.ops, createdAt: daysAgo(3) },
    { shipmentId: IDS.s9, status: 'DELIVERY_FAILED', description: 'Delivery failed: No one home', actorId: IDS.courier2, createdAt: daysAgo(2) },
    // s10 — CANCELLED
    { shipmentId: IDS.s10, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer1, createdAt: daysAgo(15) },
    { shipmentId: IDS.s10, status: 'CANCELLED', description: 'Cancelled by customer', actorId: IDS.customer1, createdAt: daysAgo(5) },
    // s11 — RETURN_INITIATED
    { shipmentId: IDS.s11, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer5, createdAt: daysAgo(14) },
    { shipmentId: IDS.s11, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer5, createdAt: daysAgo(13) },
    { shipmentId: IDS.s11, status: 'ASSIGNED', description: 'Courier assigned', actorId: IDS.ops, createdAt: daysAgo(12) },
    { shipmentId: IDS.s11, status: 'PICKED_UP', description: 'Parcel picked up', actorId: IDS.courier1, createdAt: daysAgo(12) },
    { shipmentId: IDS.s11, status: 'AT_ORIGIN_HUB', description: 'Arrived at origin hub', actorId: IDS.hubMgr1, location: 'Dhaka Central Hub', createdAt: daysAgo(11) },
    { shipmentId: IDS.s11, status: 'IN_TRANSIT', description: 'In transit to Chattogram', actorId: IDS.hubMgr1, createdAt: daysAgo(9) },
    { shipmentId: IDS.s11, status: 'AT_DESTINATION_HUB', description: 'Arrived at Chattogram', actorId: IDS.hubMgr2, location: 'Chattogram Port Hub', createdAt: daysAgo(7) },
    { shipmentId: IDS.s11, status: 'OUT_FOR_DELIVERY', description: 'Out for delivery', actorId: IDS.ops, createdAt: daysAgo(5) },
    { shipmentId: IDS.s11, status: 'DELIVERY_FAILED', description: 'Delivery failed: Refused by recipient', actorId: IDS.courier3, createdAt: daysAgo(5) },
    { shipmentId: IDS.s11, status: 'DELIVERY_FAILED', description: 'Second attempt failed', actorId: IDS.courier3, createdAt: daysAgo(4) },
    { shipmentId: IDS.s11, status: 'RETURN_INITIATED', description: 'Return initiated: Max attempts reached', actorId: IDS.ops, createdAt: daysAgo(3) },
    // s12 & s13
    { shipmentId: IDS.s12, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer2, createdAt: daysAgo(2) },
    { shipmentId: IDS.s13, status: 'CREATED', description: 'Shipment booked', actorId: IDS.customer3, createdAt: daysAgo(1) },
  ];

  await prisma.shipmentTrackingEvent.createMany({
    data: trackingEventsData as never,
    skipDuplicates: false, // allow multiple events per shipment
  });

  // ── 9. Payments ────────────────────────────────────────────────────────────────
  console.log('💳  Seeding payments…');

  // NOTE: These are SIMULATED demo payments.
  // No real bKash or Stripe transactions were created.
  // bkashTransactionId values are fake demo IDs, never submitted to bKash.

  const paymentsData = [
    // s1 — pending, no payment initiated yet
    { shipmentId: IDS.s1, amount: 110.00, status: 'PENDING', provider: 'BKASH' },
    // s2 — completed bKash
    {
      shipmentId: IDS.s2, amount: 130.00, status: 'COMPLETED', provider: 'BKASH',
      bkashTransactionId: 'DEMO_TRX_001', bkashPaymentId: 'DEMO_BK_001', paidAt: daysAgo(3),
    },
    // s3 — completed bKash
    {
      shipmentId: IDS.s3, amount: 150.00, status: 'COMPLETED', provider: 'BKASH',
      bkashTransactionId: 'DEMO_TRX_002', bkashPaymentId: 'DEMO_BK_002', paidAt: daysAgo(4),
    },
    // s4 — completed Stripe (demo)
    {
      shipmentId: IDS.s4, amount: 200.00, status: 'COMPLETED', provider: 'STRIPE',
      stripePaymentIntent: 'pi_demo_0000001', stripeSessionId: 'cs_demo_0000001', paidAt: daysAgo(1),
    },
    // s5 — completed bKash
    {
      shipmentId: IDS.s5, amount: 125.00, status: 'COMPLETED', provider: 'BKASH',
      bkashTransactionId: 'DEMO_TRX_003', bkashPaymentId: 'DEMO_BK_003', paidAt: daysAgo(5),
    },
    // s6 — completed Stripe
    {
      shipmentId: IDS.s6, amount: 280.00, status: 'COMPLETED', provider: 'STRIPE',
      stripePaymentIntent: 'pi_demo_0000002', stripeSessionId: 'cs_demo_0000002', paidAt: daysAgo(6),
    },
    // s7 — completed bKash
    {
      shipmentId: IDS.s7, amount: 95.00, status: 'COMPLETED', provider: 'BKASH',
      bkashTransactionId: 'DEMO_TRX_004', bkashPaymentId: 'DEMO_BK_004', paidAt: daysAgo(7),
    },
    // s8 — completed bKash
    {
      shipmentId: IDS.s8, amount: 120.00, status: 'COMPLETED', provider: 'BKASH',
      bkashTransactionId: 'DEMO_TRX_005', bkashPaymentId: 'DEMO_BK_005', paidAt: daysAgo(9),
    },
    // s9 — completed bKash
    {
      shipmentId: IDS.s9, amount: 90.00, status: 'COMPLETED', provider: 'BKASH',
      bkashTransactionId: 'DEMO_TRX_006', bkashPaymentId: 'DEMO_BK_006', paidAt: daysAgo(11),
    },
    // s10 — cancelled (never paid)
    { shipmentId: IDS.s10, amount: 80.00, status: 'CANCELLED', provider: 'BKASH', cancelledAt: daysAgo(5) },
    // s11 — completed bKash
    {
      shipmentId: IDS.s11, amount: 150.00, status: 'COMPLETED', provider: 'BKASH',
      bkashTransactionId: 'DEMO_TRX_007', bkashPaymentId: 'DEMO_BK_007', paidAt: daysAgo(13),
    },
    // s12, s13 — pending
    { shipmentId: IDS.s12, amount: 130.00, status: 'PENDING', provider: 'BKASH' },
    { shipmentId: IDS.s13, amount: 140.00, status: 'PENDING', provider: 'BKASH' },
  ];

  for (const p of paymentsData) {
    // Use shipmentId uniqueness — only one payment per shipment in seed
    const exists = await prisma.payment.findFirst({ where: { shipmentId: p.shipmentId }, select: { id: true } });
    if (!exists) {
      await prisma.payment.create({
        data: {
          shipmentId: p.shipmentId,
          amount: p.amount,
          status: p.status as never,
          provider: p.provider as never,
          bkashTransactionId: (p as { bkashTransactionId?: string }).bkashTransactionId ?? null,
          bkashPaymentId: (p as { bkashPaymentId?: string }).bkashPaymentId ?? null,
          stripePaymentIntent: (p as { stripePaymentIntent?: string }).stripePaymentIntent ?? null,
          stripeSessionId: (p as { stripeSessionId?: string }).stripeSessionId ?? null,
          paidAt: (p as { paidAt?: Date }).paidAt ?? null,
          cancelledAt: (p as { cancelledAt?: Date }).cancelledAt ?? null,
        },
      });
    }
  }

  // ── 10. Pickup requests ───────────────────────────────────────────────────────
  console.log('🚚  Seeding pickup requests…');

  // Only for shipments that have requested or beyond
  const pickupData = [
    { shipmentId: IDS.s2, status: 'PENDING', requestedAt: daysAgo(3) },
    { shipmentId: IDS.s3, status: 'ASSIGNED', requestedAt: daysAgo(4) },
    { shipmentId: IDS.s4, status: 'COMPLETED', requestedAt: daysAgo(1), completedAt: hoursAgo(4) },
    { shipmentId: IDS.s5, status: 'COMPLETED', requestedAt: daysAgo(5), completedAt: daysAgo(4) },
    { shipmentId: IDS.s6, status: 'COMPLETED', requestedAt: daysAgo(6), completedAt: daysAgo(5) },
    { shipmentId: IDS.s7, status: 'COMPLETED', requestedAt: daysAgo(7), completedAt: daysAgo(6) },
    { shipmentId: IDS.s8, status: 'COMPLETED', requestedAt: daysAgo(9), completedAt: daysAgo(8) },
    { shipmentId: IDS.s9, status: 'COMPLETED', requestedAt: daysAgo(11), completedAt: daysAgo(10) },
    { shipmentId: IDS.s11, status: 'COMPLETED', requestedAt: daysAgo(13), completedAt: daysAgo(12) },
  ];

  for (const pr of pickupData) {
    const exists = await prisma.pickupRequest.findUnique({ where: { shipmentId: pr.shipmentId }, select: { id: true } });
    if (!exists) {
      await prisma.pickupRequest.create({ data: pr as never });
    }
  }

  // ── 11. Courier assignments ───────────────────────────────────────────────────
  console.log('🛵  Seeding courier assignments…');

  const assignmentsData = [
    // s3 — ACTIVE pickup assignment for courier1
    {
      shipmentId: IDS.s3, courierProfileId: IDS.cpCourier1, type: 'PICKUP', status: 'ACTIVE',
      assignedBy: IDS.ops, assignedAt: daysAgo(3), acceptedAt: daysAgo(3),
    },
    // s4 — COMPLETED pickup
    {
      shipmentId: IDS.s4, courierProfileId: IDS.cpCourier1, type: 'PICKUP', status: 'COMPLETED',
      assignedBy: IDS.ops, assignedAt: hoursAgo(8), acceptedAt: hoursAgo(7), pickedUpAt: hoursAgo(4),
    },
    // s5 — COMPLETED pickup by courier3
    {
      shipmentId: IDS.s5, courierProfileId: IDS.cpCourier3, type: 'PICKUP', status: 'COMPLETED',
      assignedBy: IDS.ops, assignedAt: daysAgo(4), acceptedAt: daysAgo(4), pickedUpAt: daysAgo(4),
    },
    // s6 — COMPLETED pickup by courier1
    {
      shipmentId: IDS.s6, courierProfileId: IDS.cpCourier1, type: 'PICKUP', status: 'COMPLETED',
      assignedBy: IDS.ops, assignedAt: daysAgo(5), acceptedAt: daysAgo(5), pickedUpAt: daysAgo(5),
    },
    // s6 — ACTIVE delivery assignment for courier4
    {
      shipmentId: IDS.s6, courierProfileId: IDS.cpCourier4, type: 'DELIVERY', status: 'ACTIVE',
      assignedBy: IDS.ops, assignedAt: daysAgo(1), acceptedAt: daysAgo(1),
    },
    // s7 — ACTIVE delivery by courier2
    {
      shipmentId: IDS.s7, courierProfileId: IDS.cpCourier2, type: 'DELIVERY', status: 'ACTIVE',
      assignedBy: IDS.ops, assignedAt: hoursAgo(2), acceptedAt: hoursAgo(2),
    },
    // s8 — COMPLETED delivery by courier4
    {
      shipmentId: IDS.s8, courierProfileId: IDS.cpCourier4, type: 'DELIVERY', status: 'COMPLETED',
      assignedBy: IDS.ops, assignedAt: daysAgo(2), acceptedAt: daysAgo(2), deliveredAt: daysAgo(1),
    },
    // s9 — COMPLETED (failed delivery) by courier2
    {
      shipmentId: IDS.s9, courierProfileId: IDS.cpCourier2, type: 'DELIVERY', status: 'COMPLETED',
      assignedBy: IDS.ops, assignedAt: daysAgo(3), acceptedAt: daysAgo(3),
    },
  ];

  for (const a of assignmentsData) {
    const exists = await prisma.courierAssignment.findFirst({
      where: { shipmentId: a.shipmentId, courierProfileId: a.courierProfileId, type: a.type as never },
      select: { id: true },
    });
    if (!exists) {
      await prisma.courierAssignment.create({ data: a as never });
    }
  }

  // ── 12. Hub transfer ──────────────────────────────────────────────────────────
  console.log('🏭  Seeding hub transfers…');

  const transfersData = [
    // s5: Cumilla → Dhaka (IN_TRANSIT)
    {
      shipmentId: IDS.s5, fromHubId: IDS.hubCumilla, toHubId: IDS.hubDhaka,
      status: 'IN_TRANSIT', dispatchedAt: daysAgo(2),
    },
    // s6: Dhaka → Chattogram (ARRIVED)
    {
      shipmentId: IDS.s6, fromHubId: IDS.hubDhaka, toHubId: IDS.hubCTG,
      status: 'ARRIVED', dispatchedAt: daysAgo(3), arrivedAt: daysAgo(1),
    },
    // s8: Chattogram → Cumilla (ARRIVED)
    {
      shipmentId: IDS.s8, fromHubId: IDS.hubCTG, toHubId: IDS.hubCumilla,
      status: 'ARRIVED', dispatchedAt: daysAgo(5), arrivedAt: daysAgo(3),
    },
  ];

  for (const t of transfersData) {
    const exists = await prisma.hubTransfer.findFirst({
      where: { shipmentId: t.shipmentId, fromHubId: t.fromHubId, toHubId: t.toHubId },
      select: { id: true },
    });
    if (!exists) {
      await prisma.hubTransfer.create({ data: t as never });
    }
  }

  // ── 13. Delivery attempts ──────────────────────────────────────────────────────
  console.log('📋  Seeding delivery attempts…');

  // s8 successful delivery
  const s8AttemptExists = await prisma.deliveryAttempt.findFirst({ where: { shipmentId: IDS.s8 } });
  if (!s8AttemptExists) {
    await prisma.deliveryAttempt.create({
      data: {
        shipmentId: IDS.s8, courierProfileId: IDS.cpCourier4,
        attemptNumber: 1, status: 'SUCCESS',
        notes: 'Delivered to recipient at door', deliveredAt: daysAgo(1),
        attemptedAt: daysAgo(1),
      },
    });
  }

  // s9 failed delivery
  const s9AttemptExists = await prisma.deliveryAttempt.findFirst({ where: { shipmentId: IDS.s9 } });
  if (!s9AttemptExists) {
    await prisma.deliveryAttempt.create({
      data: {
        shipmentId: IDS.s9, courierProfileId: IDS.cpCourier2,
        attemptNumber: 1, status: 'FAILED',
        failureReason: 'NO_ONE_HOME', notes: 'Nobody answered the door',
        attemptedAt: daysAgo(2),
      },
    });
  }

  // s11 two failed attempts
  const s11AttemptCount = await prisma.deliveryAttempt.count({ where: { shipmentId: IDS.s11 } });
  if (s11AttemptCount === 0) {
    await prisma.deliveryAttempt.createMany({
      data: [
        {
          shipmentId: IDS.s11, courierProfileId: IDS.cpCourier3,
          attemptNumber: 1, status: 'FAILED',
          failureReason: 'REFUSED_BY_RECIPIENT', notes: 'Recipient refused to accept',
          attemptedAt: daysAgo(5),
        },
        {
          shipmentId: IDS.s11, courierProfileId: IDS.cpCourier3,
          attemptNumber: 2, status: 'FAILED',
          failureReason: 'REFUSED_BY_RECIPIENT', notes: 'Second refusal — return initiated',
          attemptedAt: daysAgo(4),
        },
      ],
    });
  }

  // ── 14. Notifications ──────────────────────────────────────────────────────────
  console.log('🔔  Seeding notifications…');

  const notificationsData = [
    { userId: IDS.customer1, type: 'SHIPMENT_CREATED', title: 'Shipment Booked', message: 'Your shipment LF-20270901-DEMO0001 has been booked. Amount due: BDT 110.00', metadata: { shipmentId: IDS.s1, trackingNumber: 'LF-20270901-DEMO0001' }, isRead: false },
    { userId: IDS.customer2, type: 'SHIPMENT_CREATED', title: 'Shipment Booked', message: 'Your shipment LF-20270901-DEMO0002 has been booked. Amount due: BDT 130.00', metadata: { shipmentId: IDS.s2 }, isRead: false },
    { userId: IDS.customer2, type: 'PAYMENT_COMPLETED', title: 'Payment Confirmed', message: 'Payment confirmed for shipment LF-20270901-DEMO0002. TrxID: DEMO_TRX_001', metadata: { shipmentId: IDS.s2 }, isRead: true },
    { userId: IDS.customer3, type: 'COURIER_ASSIGNED', title: 'Courier Assigned', message: 'A courier has been assigned to your shipment LF-20270901-DEMO0003', metadata: { shipmentId: IDS.s3 }, isRead: false },
    { userId: IDS.customer3, type: 'DELIVERED', title: 'Parcel Delivered', message: 'Your shipment LF-20270901-DEMO0008 has been delivered', metadata: { shipmentId: IDS.s8 }, isRead: false },
    { userId: IDS.customer4, type: 'DELIVERY_FAILED', title: 'Delivery Attempt Failed', message: 'Delivery attempt for LF-20270901-DEMO0009 failed: No one home', metadata: { shipmentId: IDS.s9 }, isRead: false },
    { userId: IDS.courier1, type: 'COURIER_ASSIGNED', title: 'New Assignment', message: 'You have been assigned to shipment LF-20270901-DEMO0003', metadata: { shipmentId: IDS.s3 }, isRead: false },
    { userId: IDS.admin, type: 'GENERAL', title: 'Demo Environment Ready', message: 'The LogiFlow demo environment has been seeded and is ready for testing.', metadata: {}, isRead: false },
  ];

  await prisma.notification.createMany({
    data: notificationsData as never,
    skipDuplicates: false, // notifications are not unique
  });

  // ── 15. Audit logs ─────────────────────────────────────────────────────────────
  console.log('📝  Seeding audit logs…');

  const auditLogsData = [
    { actorId: IDS.admin, action: 'HUB_CREATED', resourceType: 'Hub', resourceId: IDS.hubDhaka, after: { name: 'Dhaka Central Hub' }, createdAt: daysAgo(60) },
    { actorId: IDS.admin, action: 'HUB_CREATED', resourceType: 'Hub', resourceId: IDS.hubCumilla, after: { name: 'Cumilla Regional Hub' }, createdAt: daysAgo(55) },
    { actorId: IDS.admin, action: 'HUB_CREATED', resourceType: 'Hub', resourceId: IDS.hubCTG, after: { name: 'Chattogram Port Hub' }, createdAt: daysAgo(50) },
    { actorId: IDS.customer1, action: 'SHIPMENT_CREATED', resourceType: 'Shipment', resourceId: IDS.s1, after: { trackingNumber: 'LF-20270901-DEMO0001' }, createdAt: daysAgo(3) },
    { actorId: IDS.customer2, action: 'PAYMENT_INITIATED', resourceType: 'Payment', resourceId: IDS.s2, metadata: { provider: 'BKASH' }, createdAt: daysAgo(3) },
    { actorId: null, action: 'PAYMENT_COMPLETED', resourceType: 'Payment', resourceId: IDS.s2, after: { trxID: 'DEMO_TRX_001' }, createdAt: daysAgo(3) },
    { actorId: IDS.ops, action: 'COURIER_ASSIGNED', resourceType: 'CourierAssignment', resourceId: IDS.s3, createdAt: daysAgo(3) },
    { actorId: IDS.courier4, action: 'DELIVERY_CONFIRMED', resourceType: 'Shipment', resourceId: IDS.s8, createdAt: daysAgo(1) },
  ];

  await prisma.auditLog.createMany({
    data: auditLogsData as never,
    skipDuplicates: false,
  });

  // ══════════════════════════════════════════════════════════════════════════════
  // ── PHASE 2: ADDITIONAL DATA — makes every dashboard feel fully populated ────
  // ══════════════════════════════════════════════════════════════════════════════
  console.log('\n🔄  Phase 2: Enriching demo data for full dashboard coverage…');

  // ── P2-A: Extra shipments (s14-s30) ──────────────────────────────────────────
  // Gives every customer a rich history so stat cards, charts and tables are full
  console.log('📬  Adding extra shipments…');

  type ExtraShipment = {
    trackingNumber: string;
    customerId: string;
    status: string;
    paymentStatus: string;
    senderName: string; senderPhone: string; senderAddress: string; senderCity: string;
    originZoneId: string;
    recipientName: string; recipientPhone: string; recipientAddress: string; recipientCity: string;
    destinationZoneId: string;
    deliveryType: string; parcelType: string;
    declaredWeightKg: number;
    price: number;
    description?: string;
    currentHubId?: string;
    deliveryAttemptCount?: number;
    deliveredAt?: Date;
    cancelledAt?: Date;
    cancellationReason?: string;
    createdAt: Date;
    updatedAt: Date;
  };

  const extraShipments: ExtraShipment[] = [
    // ── customer1 (Arif Hasan) — needs more history ──────────────────────────
    {
      trackingNumber: 'LF-20270901-DEMO0014',
      customerId: IDS.customer1, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Arif Hasan', senderPhone: '01911000001', senderAddress: 'Dhanmondi Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaSouth,
      recipientName: 'Sonia Islam', recipientPhone: '01911000004', recipientAddress: 'Kotwali Cumilla', recipientCity: 'Cumilla', destinationZoneId: IDS.zoneCumillaMain,
      deliveryType: 'STANDARD', parcelType: 'REGULAR', declaredWeightKg: 1.5, price: 100.00,
      description: 'Grocery items', deliveredAt: daysAgo(10),
      createdAt: daysAgo(18), updatedAt: daysAgo(10),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0015',
      customerId: IDS.customer1, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Arif Hasan', senderPhone: '01911000001', senderAddress: 'Dhanmondi Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaSouth,
      recipientName: 'Mitu Khatun', recipientPhone: '01911000002', recipientAddress: 'Mirpur Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'EXPRESS', parcelType: 'DOCUMENT', declaredWeightKg: 0.2, price: 130.00,
      description: 'Office documents', deliveredAt: daysAgo(18),
      createdAt: daysAgo(25), updatedAt: daysAgo(18),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0016',
      customerId: IDS.customer1, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Arif Hasan', senderPhone: '01911000001', senderAddress: 'Dhanmondi Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaSouth,
      recipientName: 'Tarek Ahmed', recipientPhone: '01911000005', recipientAddress: 'Gulshan Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'SAME_DAY', parcelType: 'FRAGILE', declaredWeightKg: 0.8, price: 200.00,
      description: 'Birthday gift (fragile)', deliveredAt: daysAgo(22),
      createdAt: daysAgo(22), updatedAt: daysAgo(22),
    },
    // ── customer2 (Mitu Khatun) ──────────────────────────────────────────────
    {
      trackingNumber: 'LF-20270901-DEMO0017',
      customerId: IDS.customer2, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Mitu Khatun', senderPhone: '01911000002', senderAddress: 'Mirpur Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Rubel Chowdhury', recipientPhone: '01911000003', recipientAddress: 'Panchlaish CTG', recipientCity: 'Chattogram', destinationZoneId: IDS.zoneCTGCity,
      deliveryType: 'STANDARD', parcelType: 'REGULAR', declaredWeightKg: 3.5, price: 135.00,
      description: 'Clothing bundle', deliveredAt: daysAgo(12),
      createdAt: daysAgo(20), updatedAt: daysAgo(12),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0018',
      customerId: IDS.customer2, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Mitu Khatun', senderPhone: '01911000002', senderAddress: 'Mirpur Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Sonia Islam', recipientPhone: '01911000004', recipientAddress: 'Kotwali Cumilla', recipientCity: 'Cumilla', destinationZoneId: IDS.zoneCumillaMain,
      deliveryType: 'EXPRESS', parcelType: 'REGULAR', declaredWeightKg: 2.0, price: 150.00,
      description: 'Electronics accessories', deliveredAt: daysAgo(8),
      createdAt: daysAgo(15), updatedAt: daysAgo(8),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0019',
      customerId: IDS.customer2, status: 'CANCELLED', paymentStatus: 'CANCELLED',
      senderName: 'Mitu Khatun', senderPhone: '01911000002', senderAddress: 'Mirpur Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Arif Hasan', recipientPhone: '01911000001', recipientAddress: 'Dhanmondi Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaSouth,
      deliveryType: 'SAME_DAY', parcelType: 'REGULAR', declaredWeightKg: 0.5, price: 200.00,
      description: 'Demo cancelled shipment', cancelledAt: daysAgo(19),
      cancellationReason: 'Recipient not available',
      createdAt: daysAgo(19), updatedAt: daysAgo(19),
    },
    // ── customer3 (Rubel Chowdhury) ──────────────────────────────────────────
    {
      trackingNumber: 'LF-20270901-DEMO0020',
      customerId: IDS.customer3, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Rubel Chowdhury', senderPhone: '01911000003', senderAddress: 'Panchlaish CTG', senderCity: 'Chattogram', originZoneId: IDS.zoneCTGCity,
      recipientName: 'Arif Hasan', recipientPhone: '01911000001', recipientAddress: 'Dhanmondi Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaSouth,
      deliveryType: 'STANDARD', parcelType: 'FRAGILE', declaredWeightKg: 2.0, price: 145.00,
      description: 'Handmade pottery', deliveredAt: daysAgo(7),
      createdAt: daysAgo(14), updatedAt: daysAgo(7),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0021',
      customerId: IDS.customer3, status: 'IN_TRANSIT', paymentStatus: 'COMPLETED',
      senderName: 'Rubel Chowdhury', senderPhone: '01911000003', senderAddress: 'Nasirabad CTG', senderCity: 'Chattogram', originZoneId: IDS.zoneCTGCity,
      recipientName: 'Tarek Ahmed', recipientPhone: '01911000005', recipientAddress: 'Gulshan Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'EXPRESS', parcelType: 'REGULAR', declaredWeightKg: 1.8, price: 150.00,
      description: 'Business samples',
      createdAt: daysAgo(5), updatedAt: daysAgo(2),
    },
    // ── customer4 (Sonia Islam) ──────────────────────────────────────────────
    {
      trackingNumber: 'LF-20270901-DEMO0022',
      customerId: IDS.customer4, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Sonia Islam', senderPhone: '01911000004', senderAddress: 'Kotwali Cumilla', senderCity: 'Cumilla', originZoneId: IDS.zoneCumillaMain,
      recipientName: 'Rubel Chowdhury', recipientPhone: '01911000003', recipientAddress: 'Panchlaish CTG', recipientCity: 'Chattogram', destinationZoneId: IDS.zoneCTGCity,
      deliveryType: 'STANDARD', parcelType: 'REGULAR', declaredWeightKg: 4.0, price: 140.00,
      description: 'Local products', deliveredAt: daysAgo(6),
      createdAt: daysAgo(13), updatedAt: daysAgo(6),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0023',
      customerId: IDS.customer4, status: 'OUT_FOR_DELIVERY', paymentStatus: 'COMPLETED',
      senderName: 'Sonia Islam', senderPhone: '01911000004', senderAddress: 'Kotwali Cumilla', senderCity: 'Cumilla', originZoneId: IDS.zoneCumillaMain,
      recipientName: 'Mitu Khatun', recipientPhone: '01911000002', recipientAddress: 'Mirpur Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'EXPRESS', parcelType: 'REGULAR', declaredWeightKg: 1.2, price: 150.00,
      description: 'Fashion accessories',
      createdAt: daysAgo(6), updatedAt: hoursAgo(3),
    },
    // ── customer5 (Tarek Ahmed) ──────────────────────────────────────────────
    {
      trackingNumber: 'LF-20270901-DEMO0024',
      customerId: IDS.customer5, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Tarek Ahmed', senderPhone: '01911000005', senderAddress: 'Gulshan Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Sonia Islam', recipientPhone: '01911000004', recipientAddress: 'Kotwali Cumilla', recipientCity: 'Cumilla', destinationZoneId: IDS.zoneCumillaMain,
      deliveryType: 'STANDARD', parcelType: 'DOCUMENT', declaredWeightKg: 0.5, price: 95.00,
      description: 'Contract papers', deliveredAt: daysAgo(9),
      createdAt: daysAgo(16), updatedAt: daysAgo(9),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0025',
      customerId: IDS.customer5, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Tarek Ahmed', senderPhone: '01911000005', senderAddress: 'Gulshan Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Arif Hasan', recipientPhone: '01911000001', recipientAddress: 'Dhanmondi Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaSouth,
      deliveryType: 'EXPRESS', parcelType: 'REGULAR', declaredWeightKg: 2.2, price: 130.00,
      description: 'Tech gadgets', deliveredAt: daysAgo(14),
      createdAt: daysAgo(21), updatedAt: daysAgo(14),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0026',
      customerId: IDS.customer5, status: 'PICKUP_REQUESTED', paymentStatus: 'COMPLETED',
      senderName: 'Tarek Ahmed', senderPhone: '01911000005', senderAddress: 'Gulshan Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Rubel Chowdhury', recipientPhone: '01911000003', recipientAddress: 'Nasirabad CTG', recipientCity: 'Chattogram', destinationZoneId: IDS.zoneCTGCity,
      deliveryType: 'STANDARD', parcelType: 'OVERSIZED', declaredWeightKg: 6.0, price: 180.00,
      description: 'Office equipment',
      createdAt: daysAgo(2), updatedAt: daysAgo(1),
    },
    // ── More delivered for admin revenue stats ───────────────────────────────
    {
      trackingNumber: 'LF-20270901-DEMO0027',
      customerId: IDS.customer1, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Arif Hasan', senderPhone: '01911000001', senderAddress: 'Dhanmondi Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaSouth,
      recipientName: 'Rubel Chowdhury', recipientPhone: '01911000003', recipientAddress: 'Panchlaish CTG', recipientCity: 'Chattogram', destinationZoneId: IDS.zoneCTGCity,
      deliveryType: 'STANDARD', parcelType: 'REGULAR', declaredWeightKg: 2.5, price: 120.00,
      description: 'Monthly package', deliveredAt: daysAgo(28),
      createdAt: daysAgo(35), updatedAt: daysAgo(28),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0028',
      customerId: IDS.customer3, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Rubel Chowdhury', senderPhone: '01911000003', senderAddress: 'Panchlaish CTG', senderCity: 'Chattogram', originZoneId: IDS.zoneCTGCity,
      recipientName: 'Sonia Islam', recipientPhone: '01911000004', recipientAddress: 'Kotwali Cumilla', recipientCity: 'Cumilla', destinationZoneId: IDS.zoneCumillaMain,
      deliveryType: 'EXPRESS', parcelType: 'REGULAR', declaredWeightKg: 1.0, price: 130.00,
      description: 'Regular delivery', deliveredAt: daysAgo(30),
      createdAt: daysAgo(37), updatedAt: daysAgo(30),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0029',
      customerId: IDS.customer4, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Sonia Islam', senderPhone: '01911000004', senderAddress: 'Kotwali Cumilla', senderCity: 'Cumilla', originZoneId: IDS.zoneCumillaMain,
      recipientName: 'Mitu Khatun', recipientPhone: '01911000002', recipientAddress: 'Mirpur Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaNorth,
      deliveryType: 'STANDARD', parcelType: 'DOCUMENT', declaredWeightKg: 0.4, price: 85.00,
      description: 'Legal papers', deliveredAt: daysAgo(24),
      createdAt: daysAgo(31), updatedAt: daysAgo(24),
    },
    {
      trackingNumber: 'LF-20270901-DEMO0030',
      customerId: IDS.customer5, status: 'DELIVERED', paymentStatus: 'COMPLETED',
      senderName: 'Tarek Ahmed', senderPhone: '01911000005', senderAddress: 'Gulshan Dhaka', senderCity: 'Dhaka', originZoneId: IDS.zoneDhakaNorth,
      recipientName: 'Arif Hasan', recipientPhone: '01911000001', recipientAddress: 'Dhanmondi Dhaka', recipientCity: 'Dhaka', destinationZoneId: IDS.zoneDhakaSouth,
      deliveryType: 'SAME_DAY', parcelType: 'REGULAR', declaredWeightKg: 0.8, price: 200.00,
      description: 'Urgent parcel', deliveredAt: daysAgo(32),
      createdAt: daysAgo(32), updatedAt: daysAgo(32),
    },
  ];

  // Store IDs for phase 2 shipments
  const extraIds: Record<string, string> = {};

  for (const s of extraShipments) {
    const shipment = await prisma.shipment.upsert({
      where: { trackingNumber: s.trackingNumber },
      update: { status: s.status as never, updatedAt: s.updatedAt },
      create: {
        trackingNumber: s.trackingNumber,
        customerId: s.customerId,
        status: s.status as never,
        paymentStatus: s.paymentStatus as never,
        senderName: s.senderName, senderPhone: s.senderPhone,
        senderAddress: s.senderAddress, senderCity: s.senderCity,
        originZoneId: s.originZoneId,
        recipientName: s.recipientName, recipientPhone: s.recipientPhone,
        recipientAddress: s.recipientAddress, recipientCity: s.recipientCity,
        destinationZoneId: s.destinationZoneId,
        deliveryType: s.deliveryType as never,
        parcelType: s.parcelType as never,
        declaredWeightKg: s.declaredWeightKg,
        price: s.price,
        description: s.description,
        currentHubId: s.currentHubId,
        deliveryAttemptCount: s.deliveryAttemptCount ?? 0,
        deliveredAt: s.deliveredAt,
        cancelledAt: s.cancelledAt,
        cancellationReason: s.cancellationReason,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      },
      select: { id: true, trackingNumber: true },
    });
    extraIds[s.trackingNumber] = shipment.id;
  }

  // Tracking events for delivered extra shipments
  const extraDeliveredNumbers = [
    'LF-20260901-DEMO0014', 'LF-20260901-DEMO0015', 'LF-20260901-DEMO0016',
    'LF-20260901-DEMO0017', 'LF-20260901-DEMO0018',
    'LF-20260901-DEMO0020',
    'LF-20260901-DEMO0022',
    'LF-20260901-DEMO0024', 'LF-20260901-DEMO0025',
    'LF-20260901-DEMO0027', 'LF-20260901-DEMO0028', 'LF-20260901-DEMO0029', 'LF-20260901-DEMO0030',
  ];

  for (const tn of extraDeliveredNumbers) {
    const sid = extraIds[tn];
    const ship = extraShipments.find(s => s.trackingNumber === tn)!;
    await prisma.shipmentTrackingEvent.createMany({
      data: [
        { shipmentId: sid, status: 'CREATED',          description: 'Shipment booked',           actorId: ship.customerId, createdAt: ship.createdAt },
        { shipmentId: sid, status: 'PICKUP_REQUESTED',  description: 'Pickup requested',          actorId: ship.customerId, createdAt: new Date(ship.createdAt.getTime() + 1 * 60 * 60 * 1000) },
        { shipmentId: sid, status: 'ASSIGNED',          description: 'Courier assigned',          actorId: IDS.ops, createdAt: new Date(ship.createdAt.getTime() + 4 * 60 * 60 * 1000) },
        { shipmentId: sid, status: 'PICKED_UP',         description: 'Parcel picked up',          actorId: IDS.courier1, createdAt: new Date(ship.createdAt.getTime() + 8 * 60 * 60 * 1000) },
        { shipmentId: sid, status: 'AT_ORIGIN_HUB',     description: 'Arrived at origin hub',     actorId: IDS.hubMgr1, createdAt: new Date(ship.createdAt.getTime() + 12 * 60 * 60 * 1000) },
        { shipmentId: sid, status: 'IN_TRANSIT',        description: 'Dispatched for delivery',   actorId: IDS.hubMgr1, createdAt: new Date(ship.createdAt.getTime() + 24 * 60 * 60 * 1000) },
        { shipmentId: sid, status: 'AT_DESTINATION_HUB',description: 'Arrived at destination',   actorId: IDS.hubMgr2, createdAt: new Date(ship.createdAt.getTime() + 36 * 60 * 60 * 1000) },
        { shipmentId: sid, status: 'OUT_FOR_DELIVERY',   description: 'Out for delivery',         actorId: IDS.ops, createdAt: new Date(ship.createdAt.getTime() + 40 * 60 * 60 * 1000) },
        { shipmentId: sid, status: 'DELIVERED',          description: 'Delivered successfully',   actorId: IDS.courier1, createdAt: ship.deliveredAt ?? ship.updatedAt },
      ] as never,
      skipDuplicates: false,
    });
  }

  // Tracking events for in-progress extra shipments
  const s21id = extraIds['LF-20260901-DEMO0021'];
  const s23id = extraIds['LF-20260901-DEMO0023'];
  const s26id = extraIds['LF-20260901-DEMO0026'];

  await prisma.shipmentTrackingEvent.createMany({
    data: [
      // s21 — IN_TRANSIT
      { shipmentId: s21id, status: 'CREATED',         description: 'Shipment booked', actorId: IDS.customer3, createdAt: daysAgo(5) },
      { shipmentId: s21id, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer3, createdAt: daysAgo(4) },
      { shipmentId: s21id, status: 'ASSIGNED',         description: 'Courier assigned', actorId: IDS.ops, createdAt: daysAgo(3) },
      { shipmentId: s21id, status: 'PICKED_UP',        description: 'Parcel picked up', actorId: IDS.courier3, createdAt: daysAgo(3) },
      { shipmentId: s21id, status: 'AT_ORIGIN_HUB',    description: 'Arrived at Chattogram Port Hub', actorId: IDS.hubMgr2, createdAt: daysAgo(2) },
      { shipmentId: s21id, status: 'IN_TRANSIT',       description: 'Dispatched to Dhaka Central Hub', actorId: IDS.hubMgr2, createdAt: daysAgo(2) },
      // s23 — OUT_FOR_DELIVERY
      { shipmentId: s23id, status: 'CREATED',          description: 'Shipment booked', actorId: IDS.customer4, createdAt: daysAgo(6) },
      { shipmentId: s23id, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer4, createdAt: daysAgo(5) },
      { shipmentId: s23id, status: 'ASSIGNED',         description: 'Courier assigned', actorId: IDS.ops, createdAt: daysAgo(4) },
      { shipmentId: s23id, status: 'PICKED_UP',        description: 'Parcel picked up', actorId: IDS.courier3, createdAt: daysAgo(4) },
      { shipmentId: s23id, status: 'AT_ORIGIN_HUB',    description: 'Arrived at hub', actorId: IDS.hubMgr2, createdAt: daysAgo(3) },
      { shipmentId: s23id, status: 'AT_DESTINATION_HUB', description: 'Arrived at Dhaka hub', actorId: IDS.hubMgr1, createdAt: daysAgo(1) },
      { shipmentId: s23id, status: 'OUT_FOR_DELIVERY', description: 'Out for delivery', actorId: IDS.ops, createdAt: hoursAgo(3) },
      // s26 — PICKUP_REQUESTED
      { shipmentId: s26id, status: 'CREATED',          description: 'Shipment booked', actorId: IDS.customer5, createdAt: daysAgo(2) },
      { shipmentId: s26id, status: 'PICKUP_REQUESTED', description: 'Pickup requested', actorId: IDS.customer5, createdAt: daysAgo(1) },
    ] as never,
    skipDuplicates: false,
  });

  // Cancelled s19
  const s19id = extraIds['LF-20260901-DEMO0019'];
  await prisma.shipmentTrackingEvent.createMany({
    data: [
      { shipmentId: s19id, status: 'CREATED',   description: 'Shipment booked', actorId: IDS.customer2, createdAt: daysAgo(19) },
      { shipmentId: s19id, status: 'CANCELLED', description: 'Cancelled by customer', actorId: IDS.customer2, createdAt: daysAgo(19) },
    ] as never,
    skipDuplicates: false,
  });

  console.log(`   ✓ ${extraShipments.length} extra shipments seeded`);

  // ── P2-B: Payments for extra delivered shipments ──────────────────────────────
  console.log('💳  Adding extra payments…');

  const extraPaymentsData = [
    { tn: 'LF-20260901-DEMO0014', amount: 100.00, provider: 'BKASH',  trx: 'DEMO_TRX_008', bid: 'DEMO_BK_008', paidAt: daysAgo(18) },
    { tn: 'LF-20260901-DEMO0015', amount: 130.00, provider: 'STRIPE', si:  'pi_demo_0000003', ss: 'cs_demo_0000003', paidAt: daysAgo(25) },
    { tn: 'LF-20260901-DEMO0016', amount: 200.00, provider: 'BKASH',  trx: 'DEMO_TRX_009', bid: 'DEMO_BK_009', paidAt: daysAgo(22) },
    { tn: 'LF-20260901-DEMO0017', amount: 135.00, provider: 'BKASH',  trx: 'DEMO_TRX_010', bid: 'DEMO_BK_010', paidAt: daysAgo(20) },
    { tn: 'LF-20260901-DEMO0018', amount: 150.00, provider: 'STRIPE', si:  'pi_demo_0000004', ss: 'cs_demo_0000004', paidAt: daysAgo(15) },
    { tn: 'LF-20260901-DEMO0019', amount: 200.00, provider: 'BKASH',  cancelled: true },
    { tn: 'LF-20260901-DEMO0020', amount: 145.00, provider: 'BKASH',  trx: 'DEMO_TRX_011', bid: 'DEMO_BK_011', paidAt: daysAgo(14) },
    { tn: 'LF-20260901-DEMO0021', amount: 150.00, provider: 'BKASH',  trx: 'DEMO_TRX_012', bid: 'DEMO_BK_012', paidAt: daysAgo(5) },
    { tn: 'LF-20260901-DEMO0022', amount: 140.00, provider: 'STRIPE', si:  'pi_demo_0000005', ss: 'cs_demo_0000005', paidAt: daysAgo(13) },
    { tn: 'LF-20260901-DEMO0023', amount: 150.00, provider: 'BKASH',  trx: 'DEMO_TRX_013', bid: 'DEMO_BK_013', paidAt: daysAgo(6) },
    { tn: 'LF-20260901-DEMO0024', amount: 95.00,  provider: 'BKASH',  trx: 'DEMO_TRX_014', bid: 'DEMO_BK_014', paidAt: daysAgo(16) },
    { tn: 'LF-20260901-DEMO0025', amount: 130.00, provider: 'STRIPE', si:  'pi_demo_0000006', ss: 'cs_demo_0000006', paidAt: daysAgo(21) },
    { tn: 'LF-20260901-DEMO0026', amount: 180.00, provider: 'BKASH',  trx: 'DEMO_TRX_015', bid: 'DEMO_BK_015', paidAt: daysAgo(2) },
    { tn: 'LF-20260901-DEMO0027', amount: 120.00, provider: 'BKASH',  trx: 'DEMO_TRX_016', bid: 'DEMO_BK_016', paidAt: daysAgo(35) },
    { tn: 'LF-20260901-DEMO0028', amount: 130.00, provider: 'STRIPE', si:  'pi_demo_0000007', ss: 'cs_demo_0000007', paidAt: daysAgo(37) },
    { tn: 'LF-20260901-DEMO0029', amount: 85.00,  provider: 'BKASH',  trx: 'DEMO_TRX_017', bid: 'DEMO_BK_017', paidAt: daysAgo(31) },
    { tn: 'LF-20260901-DEMO0030', amount: 200.00, provider: 'STRIPE', si:  'pi_demo_0000008', ss: 'cs_demo_0000008', paidAt: daysAgo(32) },
  ];

  for (const p of extraPaymentsData) {
    const sid = extraIds[p.tn];
    if (!sid) continue;
    const exists = await prisma.payment.findFirst({ where: { shipmentId: sid }, select: { id: true } });
    if (!exists) {
      await prisma.payment.create({
        data: {
          shipmentId: sid,
          amount: p.amount,
          status: p.cancelled ? 'CANCELLED' : 'COMPLETED',
          provider: p.provider as never,
          bkashTransactionId: p.trx ?? null,
          bkashPaymentId: p.bid ?? null,
          stripePaymentIntent: p.si ?? null,
          stripeSessionId: p.ss ?? null,
          paidAt: p.paidAt ?? null,
          cancelledAt: p.cancelled ? daysAgo(19) : null,
        },
      });
    }
  }

  console.log(`   ✓ ${extraPaymentsData.length} extra payments seeded`);

  // ── P2-C: Extra courier assignments for rich courier dashboard ────────────────
  // courier1 needs many COMPLETED assignments (earnings history)
  // courier2 needs ACTIVE assignments to show on dashboard table
  console.log('🛵  Adding extra courier assignments…');

  const extraAssignments = [
    // courier1 — historical COMPLETED deliveries (earnings)
    { shipmentId: extraIds['LF-20260901-DEMO0014'], courierProfileId: IDS.cpCourier1, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(11), acceptedAt: daysAgo(11), deliveredAt: daysAgo(10) },
    { shipmentId: extraIds['LF-20260901-DEMO0015'], courierProfileId: IDS.cpCourier1, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(19), acceptedAt: daysAgo(19), deliveredAt: daysAgo(18) },
    { shipmentId: extraIds['LF-20260901-DEMO0016'], courierProfileId: IDS.cpCourier1, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(23), acceptedAt: daysAgo(23), deliveredAt: daysAgo(22) },
    { shipmentId: extraIds['LF-20260901-DEMO0020'], courierProfileId: IDS.cpCourier1, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(8), acceptedAt: daysAgo(8), deliveredAt: daysAgo(7) },
    { shipmentId: extraIds['LF-20260901-DEMO0027'], courierProfileId: IDS.cpCourier1, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(29), acceptedAt: daysAgo(29), deliveredAt: daysAgo(28) },
    { shipmentId: extraIds['LF-20260901-DEMO0029'], courierProfileId: IDS.cpCourier1, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(25), acceptedAt: daysAgo(25), deliveredAt: daysAgo(24) },
    { shipmentId: extraIds['LF-20260901-DEMO0030'], courierProfileId: IDS.cpCourier1, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(32), acceptedAt: daysAgo(32), deliveredAt: daysAgo(32) },
    // courier2 — active delivery for s23 (OUT_FOR_DELIVERY)
    { shipmentId: extraIds['LF-20260901-DEMO0023'], courierProfileId: IDS.cpCourier2, type: 'DELIVERY', status: 'ACTIVE', assignedBy: IDS.ops, assignedAt: hoursAgo(3), acceptedAt: hoursAgo(3) },
    // courier2 — historical completions
    { shipmentId: extraIds['LF-20260901-DEMO0017'], courierProfileId: IDS.cpCourier2, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(13), acceptedAt: daysAgo(13), deliveredAt: daysAgo(12) },
    { shipmentId: extraIds['LF-20260901-DEMO0022'], courierProfileId: IDS.cpCourier2, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(7), acceptedAt: daysAgo(7), deliveredAt: daysAgo(6) },
    { shipmentId: extraIds['LF-20260901-DEMO0024'], courierProfileId: IDS.cpCourier2, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(10), acceptedAt: daysAgo(10), deliveredAt: daysAgo(9) },
    { shipmentId: extraIds['LF-20260901-DEMO0028'], courierProfileId: IDS.cpCourier2, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(31), acceptedAt: daysAgo(31), deliveredAt: daysAgo(30) },
    // courier3 — active pickup for s26
    { shipmentId: extraIds['LF-20260901-DEMO0026'], courierProfileId: IDS.cpCourier3, type: 'PICKUP', status: 'ACTIVE', assignedBy: IDS.ops, assignedAt: daysAgo(1), acceptedAt: daysAgo(1) },
    // courier3 — completions
    { shipmentId: extraIds['LF-20260901-DEMO0021'], courierProfileId: IDS.cpCourier3, type: 'PICKUP', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(4), acceptedAt: daysAgo(4), pickedUpAt: daysAgo(3) },
    // courier4 — completions
    { shipmentId: extraIds['LF-20260901-DEMO0018'], courierProfileId: IDS.cpCourier4, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(9), acceptedAt: daysAgo(9), deliveredAt: daysAgo(8) },
    { shipmentId: extraIds['LF-20260901-DEMO0025'], courierProfileId: IDS.cpCourier4, type: 'DELIVERY', status: 'COMPLETED', assignedBy: IDS.ops, assignedAt: daysAgo(15), acceptedAt: daysAgo(15), deliveredAt: daysAgo(14) },
  ];

  for (const a of extraAssignments) {
    if (!a.shipmentId) continue; // skip if extraIds lookup failed
    const exists = await prisma.courierAssignment.findFirst({
      where: { shipmentId: a.shipmentId, courierProfileId: a.courierProfileId, type: a.type as never },
      select: { id: true },
    });
    if (!exists) {
      await prisma.courierAssignment.create({ data: a as never });
    }
  }

  // Update totalDeliveries to reflect full history
  await prisma.courierProfile.update({ where: { id: IDS.cpCourier1 }, data: { totalDeliveries: 54 } });
  await prisma.courierProfile.update({ where: { id: IDS.cpCourier2 }, data: { totalDeliveries: 31 } });
  await prisma.courierProfile.update({ where: { id: IDS.cpCourier3 }, data: { totalDeliveries: 16 } });
  await prisma.courierProfile.update({ where: { id: IDS.cpCourier4 }, data: { totalDeliveries: 38 } });

  console.log(`   ✓ ${extraAssignments.length} extra courier assignments seeded`);

  // Delivery attempts for extra completed deliveries
  const extraDeliveryAttempts = [
    ...['LF-20260901-DEMO0014','LF-20260901-DEMO0015','LF-20260901-DEMO0016',
        'LF-20260901-DEMO0017','LF-20260901-DEMO0018','LF-20260901-DEMO0020',
        'LF-20260901-DEMO0022','LF-20260901-DEMO0024','LF-20260901-DEMO0025',
        'LF-20260901-DEMO0027','LF-20260901-DEMO0028','LF-20260901-DEMO0029',
        'LF-20260901-DEMO0030',
    ].map((tn) => {
      const ship = extraShipments.find(s => s.trackingNumber === tn)!;
      const cpId = ['LF-20260901-DEMO0017','LF-20260901-DEMO0022','LF-20260901-DEMO0024','LF-20260901-DEMO0028'].includes(tn) ? IDS.cpCourier2
                 : ['LF-20260901-DEMO0018','LF-20260901-DEMO0025'].includes(tn) ? IDS.cpCourier4
                 : IDS.cpCourier1;
      return {
        shipmentId: extraIds[tn],
        courierProfileId: cpId,
        attemptNumber: 1,
        status: 'SUCCESS',
        notes: 'Delivered to recipient',
        deliveredAt: ship.deliveredAt ?? ship.updatedAt,
        attemptedAt: ship.deliveredAt ?? ship.updatedAt,
      };
    }),
  ];

  for (const attempt of extraDeliveryAttempts) {
    if (!attempt.shipmentId) continue;
    const exists = await prisma.deliveryAttempt.findFirst({ where: { shipmentId: attempt.shipmentId }, select: { id: true } });
    if (!exists) {
      await prisma.deliveryAttempt.create({ data: attempt as never });
    }
  }

  // ── P2-D: Extra hub transfers ─────────────────────────────────────────────────
  console.log('🏭  Adding extra hub transfers…');

  const extraTransfers = [
    // Dhaka → Chattogram (for s21 — IN_TRANSIT)
    { shipmentId: extraIds['LF-20260901-DEMO0021'], fromHubId: IDS.hubCTG, toHubId: IDS.hubDhaka, status: 'IN_TRANSIT', dispatchedAt: daysAgo(2) },
    // Cumilla → Dhaka (for s23 — arrived)
    { shipmentId: extraIds['LF-20260901-DEMO0023'], fromHubId: IDS.hubCumilla, toHubId: IDS.hubDhaka, status: 'ARRIVED', dispatchedAt: daysAgo(3), arrivedAt: daysAgo(1) },
    // Historical transfers for admin/hub view
    { shipmentId: extraIds['LF-20260901-DEMO0014'], fromHubId: IDS.hubDhaka, toHubId: IDS.hubCumilla, status: 'ARRIVED', dispatchedAt: daysAgo(16), arrivedAt: daysAgo(14) },
    { shipmentId: extraIds['LF-20260901-DEMO0015'], fromHubId: IDS.hubDhaka, toHubId: IDS.hubDhaka,   status: 'ARRIVED', dispatchedAt: daysAgo(23), arrivedAt: daysAgo(22) },
    { shipmentId: extraIds['LF-20260901-DEMO0017'], fromHubId: IDS.hubDhaka, toHubId: IDS.hubCTG,    status: 'ARRIVED', dispatchedAt: daysAgo(18), arrivedAt: daysAgo(16) },
    { shipmentId: extraIds['LF-20260901-DEMO0022'], fromHubId: IDS.hubCumilla, toHubId: IDS.hubCTG,   status: 'ARRIVED', dispatchedAt: daysAgo(11), arrivedAt: daysAgo(9) },
    { shipmentId: extraIds['LF-20260901-DEMO0027'], fromHubId: IDS.hubDhaka, toHubId: IDS.hubCTG,    status: 'ARRIVED', dispatchedAt: daysAgo(33), arrivedAt: daysAgo(31) },
    { shipmentId: extraIds['LF-20260901-DEMO0028'], fromHubId: IDS.hubCTG, toHubId: IDS.hubCumilla,  status: 'ARRIVED', dispatchedAt: daysAgo(35), arrivedAt: daysAgo(33) },
  ];

  for (const t of extraTransfers) {
    if (!t.shipmentId) continue;
    const exists = await prisma.hubTransfer.findFirst({
      where: { shipmentId: t.shipmentId, fromHubId: t.fromHubId, toHubId: t.toHubId },
      select: { id: true },
    });
    if (!exists) {
      await prisma.hubTransfer.create({ data: t as never });
    }
  }

  console.log(`   ✓ ${extraTransfers.length} extra hub transfers seeded`);

  // ── P2-E: Extra notifications for every role ──────────────────────────────────
  console.log('🔔  Adding extra notifications…');

  const extraNotifications = [
    // customer1 — full notification inbox
    { userId: IDS.customer1, type: 'PAYMENT_COMPLETED',  title: 'Payment Confirmed',       message: 'Payment of BDT 200.00 confirmed for DEMO0016 via bKash. TrxID: DEMO_TRX_009', isRead: true },
    { userId: IDS.customer1, type: 'COURIER_ASSIGNED',   title: 'Courier Assigned',        message: 'A courier has been assigned to your shipment DEMO0015', isRead: true },
    { userId: IDS.customer1, type: 'PARCEL_PICKED_UP',   title: 'Parcel Picked Up',        message: 'Your parcel DEMO0014 has been picked up by courier', isRead: true },
    { userId: IDS.customer1, type: 'DELIVERED',          title: 'Parcel Delivered',        message: 'Your shipment DEMO0014 was delivered successfully', isRead: false },
    { userId: IDS.customer1, type: 'DELIVERED',          title: 'Parcel Delivered',        message: 'Your shipment DEMO0027 was delivered successfully', isRead: false },
    { userId: IDS.customer1, type: 'IN_TRANSIT',         title: 'Shipment In Transit',     message: 'Your shipment DEMO0004 is now in transit', isRead: false },
    // customer2
    { userId: IDS.customer2, type: 'PARCEL_PICKED_UP',   title: 'Parcel Picked Up',        message: 'Your parcel DEMO0017 has been picked up by courier', isRead: true },
    { userId: IDS.customer2, type: 'DELIVERED',          title: 'Parcel Delivered',        message: 'Your shipment DEMO0017 was delivered successfully', isRead: false },
    { userId: IDS.customer2, type: 'OUT_FOR_DELIVERY',   title: 'Out For Delivery',        message: 'Your shipment DEMO0007 is out for delivery', isRead: false },
    { userId: IDS.customer2, type: 'PAYMENT_COMPLETED',  title: 'Payment Confirmed',       message: 'Payment of BDT 150.00 confirmed for DEMO0018 via Stripe', isRead: true },
    // customer3
    { userId: IDS.customer3, type: 'IN_TRANSIT',         title: 'Shipment In Transit',     message: 'Your shipment DEMO0021 is now in transit to Dhaka', isRead: false },
    { userId: IDS.customer3, type: 'DELIVERED',          title: 'Parcel Delivered',        message: 'Your shipment DEMO0020 was delivered successfully', isRead: false },
    { userId: IDS.customer3, type: 'PAYMENT_COMPLETED',  title: 'Payment Confirmed',       message: 'Payment of BDT 145.00 confirmed for DEMO0020 via bKash', isRead: true },
    // customer4
    { userId: IDS.customer4, type: 'OUT_FOR_DELIVERY',   title: 'Out For Delivery',        message: 'Your shipment DEMO0023 is out for delivery now', isRead: false },
    { userId: IDS.customer4, type: 'DELIVERED',          title: 'Parcel Delivered',        message: 'Your shipment DEMO0022 was delivered successfully', isRead: false },
    { userId: IDS.customer4, type: 'PAYMENT_COMPLETED',  title: 'Payment Confirmed',       message: 'Payment of BDT 140.00 confirmed for DEMO0022 via Stripe', isRead: true },
    // customer5
    { userId: IDS.customer5, type: 'SHIPMENT_CREATED',   title: 'Shipment Booked',         message: 'Your shipment DEMO0026 has been booked. Awaiting pickup', isRead: false },
    { userId: IDS.customer5, type: 'DELIVERED',          title: 'Parcel Delivered',        message: 'Your shipment DEMO0024 was delivered successfully', isRead: false },
    { userId: IDS.customer5, type: 'DELIVERED',          title: 'Parcel Delivered',        message: 'Your shipment DEMO0025 was delivered successfully', isRead: true },
    // couriers
    { userId: IDS.courier1,  type: 'COURIER_ASSIGNED',   title: 'New Delivery Assignment', message: 'You have a new delivery assignment for DEMO0014', isRead: true },
    { userId: IDS.courier1,  type: 'COURIER_ASSIGNED',   title: 'New Delivery Assignment', message: 'You have a new delivery assignment for DEMO0020', isRead: false },
    { userId: IDS.courier2,  type: 'COURIER_ASSIGNED',   title: 'New Delivery Assignment', message: 'You have a new delivery assignment for DEMO0023', isRead: false },
    { userId: IDS.courier2,  type: 'COURIER_ASSIGNED',   title: 'New Delivery Assignment', message: 'You have a new delivery assignment for DEMO0017', isRead: true },
    { userId: IDS.courier3,  type: 'COURIER_ASSIGNED',   title: 'New Pickup Assignment',   message: 'You have a new pickup assignment for DEMO0026', isRead: false },
    { userId: IDS.courier4,  type: 'COURIER_ASSIGNED',   title: 'New Delivery Assignment', message: 'You have a new delivery assignment for DEMO0006', isRead: false },
    // hub managers
    { userId: IDS.hubMgr1,   type: 'ARRIVED_AT_HUB',     title: 'Shipment Arrived',        message: 'DEMO0005 has arrived at Dhaka Central Hub from Cumilla', isRead: false },
    { userId: IDS.hubMgr1,   type: 'ARRIVED_AT_HUB',     title: 'Shipment Arrived',        message: 'DEMO0023 has arrived at Dhaka Central Hub', isRead: false },
    { userId: IDS.hubMgr1,   type: 'IN_TRANSIT',          title: 'Transfer Dispatched',     message: 'DEMO0006 has been dispatched to Chattogram Port Hub', isRead: true },
    { userId: IDS.hubMgr2,   type: 'ARRIVED_AT_HUB',     title: 'Shipment Arrived',        message: 'DEMO0006 has arrived at Chattogram Port Hub from Dhaka', isRead: false },
    { userId: IDS.hubMgr2,   type: 'IN_TRANSIT',          title: 'Transfer Dispatched',     message: 'DEMO0021 has been dispatched to Dhaka Central Hub', isRead: false },
    // ops manager
    { userId: IDS.ops,       type: 'DELIVERY_FAILED',     title: 'Delivery Failed',         message: 'DEMO0009 delivery failed — No one home. Attempt 1/3', isRead: false },
    { userId: IDS.ops,       type: 'SHIPMENT_CANCELLED',  title: 'Shipment Cancelled',      message: 'DEMO0010 was cancelled by customer', isRead: true },
    { userId: IDS.ops,       type: 'GENERAL',             title: 'Return Initiated',        message: 'DEMO0011 return has been initiated after 2 failed attempts', isRead: false },
    // admin
    { userId: IDS.admin,     type: 'GENERAL',             title: 'New Hub Manager Assigned', message: 'Karim Hussain assigned as manager of Dhaka Central Hub', isRead: true },
    { userId: IDS.admin,     type: 'PAYMENT_COMPLETED',   title: 'Large Payment Received',  message: 'Payment of BDT 280.00 received for DEMO0006 via Stripe', isRead: false },
    { userId: IDS.admin,     type: 'GENERAL',             title: 'System Healthy',          message: '30 shipments seeded. All hubs active. 4 couriers available.', isRead: false },
  ];

  await prisma.notification.createMany({
    data: extraNotifications as never,
    skipDuplicates: false,
  });

  console.log(`   ✓ ${extraNotifications.length} extra notifications seeded`);

  // ── P2-F: Extra audit logs for admin panel ────────────────────────────────────
  console.log('📝  Adding extra audit logs…');

  const extraAuditLogs = [
    // User management
    { actorId: IDS.admin, action: 'USER_ROLE_CHANGED',  resourceType: 'User',        resourceId: IDS.courier1,          before: { role: 'CUSTOMER' }, after: { role: 'COURIER' },      createdAt: daysAgo(29) },
    { actorId: IDS.admin, action: 'USER_ROLE_CHANGED',  resourceType: 'User',        resourceId: IDS.hubMgr1,           before: { role: 'CUSTOMER' }, after: { role: 'HUB_MANAGER' },  createdAt: daysAgo(28) },
    { actorId: IDS.admin, action: 'USER_ROLE_CHANGED',  resourceType: 'User',        resourceId: IDS.hubMgr2,           before: { role: 'CUSTOMER' }, after: { role: 'HUB_MANAGER' },  createdAt: daysAgo(27) },
    // Pricing
    { actorId: IDS.admin, action: 'PRICING_RULE_CREATED', resourceType: 'PricingRule', resourceId: 'pr_default_logiflow1', after: { name: 'Standard Default Rate', basePrice: 80 }, createdAt: daysAgo(55) },
    { actorId: IDS.admin, action: 'PRICING_RULE_CREATED', resourceType: 'PricingRule', resourceId: 'pr_express_logiflow2', after: { name: 'Express Surcharge', surcharge: 50 },     createdAt: daysAgo(54) },
    { actorId: IDS.admin, action: 'PRICING_RULE_UPDATED', resourceType: 'PricingRule', resourceId: 'pr_sameday_logiflo3',  after: { deliveryTypeSurcharge: 120 },                     createdAt: daysAgo(40) },
    // Shipments
    { actorId: IDS.customer1, action: 'SHIPMENT_CREATED',    resourceType: 'Shipment', resourceId: IDS.s4,  after: { trackingNumber: 'LF-20260901-DEMO0004' }, createdAt: daysAgo(1) },
    { actorId: IDS.customer5, action: 'SHIPMENT_CREATED',    resourceType: 'Shipment', resourceId: IDS.s6,  after: { trackingNumber: 'LF-20260901-DEMO0006' }, createdAt: daysAgo(7) },
    { actorId: IDS.customer4, action: 'SHIPMENT_CREATED',    resourceType: 'Shipment', resourceId: IDS.s9,  after: { trackingNumber: 'LF-20260901-DEMO0009' }, createdAt: daysAgo(12) },
    { actorId: IDS.customer1, action: 'SHIPMENT_CANCELLED',  resourceType: 'Shipment', resourceId: IDS.s10, after: { reason: 'Changed my mind' },              createdAt: daysAgo(5) },
    { actorId: IDS.ops, action: 'SHIPMENT_STATUS_CHANGED',   resourceType: 'Shipment', resourceId: IDS.s5,  after: { status: 'IN_TRANSIT' },                   createdAt: daysAgo(2) },
    // Couriers
    { actorId: IDS.ops, action: 'COURIER_ASSIGNED',              resourceType: 'CourierAssignment', resourceId: IDS.s3, after: { courier: 'courier1', type: 'PICKUP' },   createdAt: daysAgo(3) },
    { actorId: IDS.ops, action: 'COURIER_ASSIGNED',              resourceType: 'CourierAssignment', resourceId: IDS.s4, after: { courier: 'courier1', type: 'PICKUP' },   createdAt: hoursAgo(8) },
    { actorId: IDS.ops, action: 'COURIER_ASSIGNED',              resourceType: 'CourierAssignment', resourceId: IDS.s6, after: { courier: 'courier4', type: 'DELIVERY' }, createdAt: daysAgo(1) },
    { actorId: IDS.ops, action: 'COURIER_REASSIGNED',            resourceType: 'CourierAssignment', resourceId: IDS.s7, after: { courier: 'courier2' },                   createdAt: daysAgo(6) },
    { actorId: IDS.ops, action: 'COURIER_ASSIGNMENT_CANCELLED',  resourceType: 'CourierAssignment', resourceId: IDS.s9, after: { reason: 'Failed delivery' },             createdAt: daysAgo(2) },
    // Payments
    { actorId: null, action: 'PAYMENT_INITIATED',  resourceType: 'Payment', resourceId: IDS.s2,  after: { provider: 'BKASH',  amount: 130 }, createdAt: daysAgo(4) },
    { actorId: null, action: 'PAYMENT_COMPLETED',  resourceType: 'Payment', resourceId: IDS.s2,  after: { provider: 'BKASH',  trxId: 'DEMO_TRX_001' }, createdAt: daysAgo(3) },
    { actorId: null, action: 'PAYMENT_COMPLETED',  resourceType: 'Payment', resourceId: IDS.s4,  after: { provider: 'STRIPE', amount: 200 }, createdAt: daysAgo(1) },
    { actorId: null, action: 'PAYMENT_COMPLETED',  resourceType: 'Payment', resourceId: IDS.s6,  after: { provider: 'STRIPE', amount: 280 }, createdAt: daysAgo(6) },
    { actorId: null, action: 'PAYMENT_COMPLETED',  resourceType: 'Payment', resourceId: IDS.s7,  after: { provider: 'BKASH',  amount: 95  }, createdAt: daysAgo(7) },
    { actorId: null, action: 'PAYMENT_CANCELLED',  resourceType: 'Payment', resourceId: IDS.s10, after: { reason: 'Cancelled before payment' }, createdAt: daysAgo(5) },
    // Hub operations
    { actorId: IDS.hubMgr1, action: 'HUB_TRANSFER_CREATED', resourceType: 'HubTransfer', resourceId: IDS.hubDhaka,   after: { from: 'Dhaka', to: 'Chattogram', shipment: 'DEMO0006' }, createdAt: daysAgo(3) },
    { actorId: IDS.hubMgr2, action: 'HUB_TRANSFER_ARRIVED', resourceType: 'HubTransfer', resourceId: IDS.hubCTG,     after: { shipment: 'DEMO0006', status: 'ARRIVED' }, createdAt: daysAgo(1) },
    { actorId: IDS.hubMgr1, action: 'HUB_TRANSFER_CREATED', resourceType: 'HubTransfer', resourceId: IDS.hubDhaka,   after: { from: 'Dhaka', to: 'Cumilla', shipment: 'DEMO0008' }, createdAt: daysAgo(5) },
    { actorId: IDS.hubMgr2, action: 'HUB_TRANSFER_ARRIVED', resourceType: 'HubTransfer', resourceId: IDS.hubCumilla, after: { shipment: 'DEMO0008', status: 'ARRIVED' }, createdAt: daysAgo(3) },
    // Delivery
    { actorId: IDS.courier4, action: 'DELIVERY_CONFIRMED', resourceType: 'Shipment', resourceId: IDS.s8, after: { status: 'DELIVERED' }, createdAt: daysAgo(1) },
    { actorId: IDS.courier2, action: 'DELIVERY_FAILED',    resourceType: 'Shipment', resourceId: IDS.s9, after: { reason: 'NO_ONE_HOME', attempt: 1 }, createdAt: daysAgo(2) },
    // Pickup
    { actorId: IDS.courier1, action: 'PICKUP_COMPLETED', resourceType: 'Shipment', resourceId: IDS.s4, after: { status: 'PICKED_UP' }, createdAt: hoursAgo(4) },
    { actorId: IDS.courier3, action: 'PICKUP_COMPLETED', resourceType: 'Shipment', resourceId: IDS.s5, after: { status: 'PICKED_UP' }, createdAt: daysAgo(4) },
    // Auth
    { actorId: IDS.admin,   action: 'USER_LOGIN', resourceType: 'User', resourceId: IDS.admin,   createdAt: daysAgo(1) },
    { actorId: IDS.ops,     action: 'USER_LOGIN', resourceType: 'User', resourceId: IDS.ops,     createdAt: daysAgo(1) },
    { actorId: IDS.hubMgr1, action: 'USER_LOGIN', resourceType: 'User', resourceId: IDS.hubMgr1, createdAt: daysAgo(1) },
  ];

  await prisma.auditLog.createMany({
    data: extraAuditLogs as never,
    skipDuplicates: false,
  });

  console.log(`   ✓ ${extraAuditLogs.length} extra audit logs seeded`);
  console.log('\n✅  Phase 2 enrichment complete!');

  // ── Hub route network (Day 4) ─────────────────────────────────────────────────
  // Populates the directed hub-to-hub route graph used by the Dijkstra route
  // optimizer.  Hub IDs come from the IDS map that was resolved by upsert above
  // — never hardcoded.  Uses @@unique([fromHubId, toHubId]) as the idempotency
  // key so running the seed multiple times is safe.
  console.log('\n🗺️   Seeding hub route network…');

  if (!IDS.hubDhaka || !IDS.hubCumilla || !IDS.hubCTG) {
    console.warn('   ⚠️  One or more required hubs not found — skipping route seeding.');
    console.warn(`   hubDhaka=${IDS.hubDhaka || 'MISSING'}, hubCumilla=${IDS.hubCumilla || 'MISSING'}, hubCTG=${IDS.hubCTG || 'MISSING'}`);
  } else {
    const routesData = [
      { fromHubId: IDS.hubDhaka,   toHubId: IDS.hubCumilla, cost: 5,  label: 'Dhaka → Cumilla' },
      { fromHubId: IDS.hubCumilla, toHubId: IDS.hubDhaka,   cost: 5,  label: 'Cumilla → Dhaka' },
      { fromHubId: IDS.hubDhaka,   toHubId: IDS.hubCTG,     cost: 12, label: 'Dhaka → Chattogram' },
      { fromHubId: IDS.hubCTG,     toHubId: IDS.hubDhaka,   cost: 12, label: 'Chattogram → Dhaka' },
      { fromHubId: IDS.hubCumilla, toHubId: IDS.hubCTG,     cost: 7,  label: 'Cumilla → Chattogram' },
      { fromHubId: IDS.hubCTG,     toHubId: IDS.hubCumilla, cost: 7,  label: 'Chattogram → Cumilla' },
    ];

    for (const r of routesData) {
      await prisma.hubRoute.upsert({
        where: { fromHubId_toHubId: { fromHubId: r.fromHubId, toHubId: r.toHubId } },
        update: { cost: r.cost, isActive: true },
        create: { fromHubId: r.fromHubId, toHubId: r.toHubId, cost: r.cost, isActive: true },
      });
      console.log(`   ✓ Route: ${r.label} (cost: ${r.cost})`);
    }

    console.log(`   ✓ ${routesData.length} hub routes seeded`);
  }

  // ── Done ───────────────────────────────────────────────────────────────────────

  console.log('\n✅  Demo seed complete!\n');
  console.log('━'.repeat(60));
  console.log('  DEMO ACCOUNTS  (all use the same password)');
  console.log('━'.repeat(60));
  console.log('  Role               Email                              Password');
  console.log('  ─────────────────  ─────────────────────────────────  ──────────────────');
  console.log(`  ADMIN              admin@demo.logiflow.app            ${DEMO_PASSWORD}`);
  console.log(`  OPERATIONS_MANAGER ops@demo.logiflow.app              ${DEMO_PASSWORD}`);
  console.log(`  HUB_MANAGER        hub.dhaka@demo.logiflow.app        ${DEMO_PASSWORD}`);
  console.log(`  HUB_MANAGER        hub.ctg@demo.logiflow.app          ${DEMO_PASSWORD}`);
  console.log(`  COURIER            courier1@demo.logiflow.app         ${DEMO_PASSWORD}`);
  console.log(`  COURIER            courier2@demo.logiflow.app         ${DEMO_PASSWORD}`);
  console.log(`  CUSTOMER           customer1@demo.logiflow.app        ${DEMO_PASSWORD}`);
  console.log(`  CUSTOMER           customer2@demo.logiflow.app        ${DEMO_PASSWORD}`);
  console.log('━'.repeat(60));
  console.log('\n  DEMO TRACKING NUMBERS (for public tracking):');
  console.log('  LF-20260901-DEMO0001  (CREATED — awaiting payment)');
  console.log('  LF-20260901-DEMO0005  (IN_TRANSIT)');
  console.log('  LF-20260901-DEMO0008  (DELIVERED)');
  console.log('  LF-20260901-DEMO0009  (DELIVERY_FAILED)');
  console.log('━'.repeat(60));
}

main()
  .catch((err) => {
    console.error('❌  Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
