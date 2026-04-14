import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SCHEDULED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED";

const prisma = new PrismaClient();

function daysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function daysAgo(days: number) {
  return daysFromNow(-days);
}

/**
 * Real Wienerberger UK brick range (names sourced from publicly indexed
 * product pages across Wienerberger UK, Brickhunter, Huws Gray, MKM etc.).
 *
 * Prices are illustrative placeholders — Wienerberger's trade list prices
 * are confidential / account-specific. The portal applies the signed-in
 * customer's discount % on top of these base prices.
 */
const BRICK_CATALOGUE: Array<{
  sku: string;
  name: string;
  description: string;
  category: string;
  colour: string;
  texture: string;
  packSize: number;
  basePrice: number;
  stockQty: number;
  leadTimeDays: number;
}> = [
  // ---------- Terca Facing Brick range ----------
  {
    sku: "WB-TER-NMT",
    name: "Terca New Montana",
    description:
      "Extruded red clay facing brick with a light texture. A modern classic red suited to new build housing.",
    category: "Facing Brick",
    colour: "Red",
    texture: "Light Textured",
    packSize: 500,
    basePrice: 612.0,
    stockQty: 240,
    leadTimeDays: 10,
  },
  {
    sku: "WB-TER-BRM",
    name: "Terca Brighton Multi",
    description:
      "Premium extruded facing brick with a vibrant red hue and a subtle, light texture.",
    category: "Facing Brick",
    colour: "Red Multi",
    texture: "Light Textured",
    packSize: 500,
    basePrice: 648.5,
    stockQty: 180,
    leadTimeDays: 10,
  },
  {
    sku: "WB-TER-FCH",
    name: "Terca Forum Charcoal",
    description:
      "Soft-mud stock brick with a deep charcoal/black tone and gentle surface texture. Contemporary cladding finish.",
    category: "Facing Brick",
    colour: "Black",
    texture: "Soft Mud",
    packSize: 500,
    basePrice: 712.0,
    stockQty: 95,
    leadTimeDays: 14,
  },
  {
    sku: "WB-TER-BUR",
    name: "Terca Burgundy",
    description:
      "Extruded red clay facing brick with a warm burgundy tone and light surface texture.",
    category: "Facing Brick",
    colour: "Red",
    texture: "Light Textured",
    packSize: 500,
    basePrice: 598.0,
    stockQty: 210,
    leadTimeDays: 10,
  },
  {
    sku: "WB-TER-RAS",
    name: "Terca Roman Andreas",
    description:
      "Slop-moulded waterstruck grey clay facing brick. Elegant, hand-finished character ideal for modern builds.",
    category: "Facing Brick",
    colour: "Grey",
    texture: "Waterstruck",
    packSize: 500,
    basePrice: 764.0,
    stockQty: 140,
    leadTimeDays: 14,
  },
  {
    sku: "WB-TER-ARZ",
    name: "Terca Arizona Yellow",
    description:
      "Thrown stock yellow clay facing brick with a light texture, giving a warm sunlit facade.",
    category: "Facing Brick",
    colour: "Yellow",
    texture: "Stock",
    packSize: 500,
    basePrice: 622.0,
    stockQty: 165,
    leadTimeDays: 10,
  },
  {
    sku: "WB-TER-JCK",
    name: "Terca Jackson's Common",
    description:
      "Smooth extruded red common brick. Robust and cost-effective for structural walls and internal use.",
    category: "Facing Brick",
    colour: "Red",
    texture: "Smooth",
    packSize: 500,
    basePrice: 512.0,
    stockQty: 320,
    leadTimeDays: 7,
  },
  {
    sku: "WB-TER-EMM",
    name: "Terca Ewhurst Medium Multi",
    description:
      "Extruded red multi facing brick, lightly textured. Versatile all-rounder for residential schemes.",
    category: "Facing Brick",
    colour: "Red Multi",
    texture: "Light Textured",
    packSize: 500,
    basePrice: 585.0,
    stockQty: 260,
    leadTimeDays: 10,
  },
  {
    sku: "WB-TER-BRK",
    name: "Terca Berkshire Red",
    description:
      "Classic extruded red facing brick with a light texture — a go-to for traditional red brick aesthetics.",
    category: "Facing Brick",
    colour: "Red",
    texture: "Light Textured",
    packSize: 500,
    basePrice: 568.0,
    stockQty: 300,
    leadTimeDays: 7,
  },
  {
    sku: "WB-TER-TPZ",
    name: "Terca Topaz",
    description:
      "Red multi stock brick with a creased texture. Widely specified for housebuilder developments.",
    category: "Facing Brick",
    colour: "Red Multi",
    texture: "Creased",
    packSize: 680,
    basePrice: 694.0,
    stockQty: 150,
    leadTimeDays: 10,
  },
  {
    sku: "WB-TER-SCM",
    name: "Terca Selected Common",
    description:
      "Smooth extruded red clay common. General-purpose hidden work and internal masonry.",
    category: "Facing Brick",
    colour: "Red",
    texture: "Smooth",
    packSize: 500,
    basePrice: 482.0,
    stockQty: 420,
    leadTimeDays: 7,
  },
  {
    sku: "WB-TER-MRD",
    name: "Terca Mulberry Red Dragface",
    description:
      "Drag-face red facing brick with a distinctive weathered texture and deep mulberry tones.",
    category: "Facing Brick",
    colour: "Red",
    texture: "Dragface",
    packSize: 500,
    basePrice: 634.0,
    stockQty: 175,
    leadTimeDays: 12,
  },
  {
    sku: "WB-TER-SAB",
    name: "Terca Swarland Autumn Brown Sandfaced",
    description:
      "Extruded sandfaced brown facing brick. Warm autumnal tones with subtle light texture.",
    category: "Facing Brick",
    colour: "Brown",
    texture: "Sandfaced",
    packSize: 500,
    basePrice: 602.0,
    stockQty: 190,
    leadTimeDays: 10,
  },
  {
    sku: "WB-TER-KMM",
    name: "Terca Kassandra Multi",
    description:
      "Red multi facing brick with blended tones — a crowd-pleaser for mixed traditional facades.",
    category: "Facing Brick",
    colour: "Red Multi",
    texture: "Light Textured",
    packSize: 500,
    basePrice: 592.0,
    stockQty: 220,
    leadTimeDays: 10,
  },
  {
    sku: "WB-TER-DPM",
    name: "Terca Denton Peak Mixed",
    description:
      "Extruded red bark-textured rustic facing brick from the Denton heritage range.",
    category: "Facing Brick",
    colour: "Red Multi",
    texture: "Bark",
    packSize: 400,
    basePrice: 678.0,
    stockQty: 120,
    leadTimeDays: 14,
  },
  {
    sku: "WB-TER-DPB",
    name: "Terca Denton Peak Bordeaux",
    description:
      "Extruded red bark-textured wirecut brick with purple and blue multi-coloured flashes.",
    category: "Facing Brick",
    colour: "Red/Purple",
    texture: "Bark/Wirecut",
    packSize: 400,
    basePrice: 689.0,
    stockQty: 100,
    leadTimeDays: 14,
  },
  {
    sku: "WB-TER-DWM",
    name: "Terca Denton Woodland Mix",
    description:
      "Red to dark blue drag-wire surfaced facing brick with woodland-blended tones.",
    category: "Facing Brick",
    colour: "Red/Blue",
    texture: "Drag Wirecut",
    packSize: 400,
    basePrice: 696.0,
    stockQty: 90,
    leadTimeDays: 14,
  },
  {
    sku: "WB-TER-DDH",
    name: "Terca Dartmoor Denton Heather",
    description:
      "Dark red multi sandfaced wirecut facing brick. Rich tones for heritage-look schemes.",
    category: "Facing Brick",
    colour: "Dark Red Multi",
    texture: "Sandfaced Wirecut",
    packSize: 400,
    basePrice: 702.0,
    stockQty: 85,
    leadTimeDays: 14,
  },
  {
    sku: "WB-TER-DSB",
    name: "Terca Denton Sahara Buff",
    description:
      "Fine-sanded cream fireclay drag-wirecut facing brick. Distinctive buff tone for contemporary facades.",
    category: "Facing Brick",
    colour: "Buff",
    texture: "Sanded Wirecut",
    packSize: 400,
    basePrice: 718.0,
    stockQty: 110,
    leadTimeDays: 14,
  },
  {
    sku: "WB-TER-WRM",
    name: "Terca Warnham Red Multi",
    description:
      "Classic red multi stock brick from the Warnham works. Widely used for traditional and heritage facades.",
    category: "Facing Brick",
    colour: "Red Multi",
    texture: "Stock",
    packSize: 500,
    basePrice: 556.0,
    stockQty: 260,
    leadTimeDays: 10,
  },
  {
    sku: "WB-TER-OER",
    name: "Terca Olde English Russet",
    description:
      "Handmade stock brick with rich russet tones and characterful creased surface. Heritage specification.",
    category: "Facing Brick",
    colour: "Russet",
    texture: "Handmade",
    packSize: 500,
    basePrice: 742.0,
    stockQty: 75,
    leadTimeDays: 18,
  },
  {
    sku: "WB-TER-OEB",
    name: "Terca Olde English Buff",
    description:
      "Handmade buff stock brick with a creased texture. Traditional character for sensitive schemes.",
    category: "Facing Brick",
    colour: "Buff",
    texture: "Handmade",
    packSize: 500,
    basePrice: 738.0,
    stockQty: 80,
    leadTimeDays: 18,
  },

  // ---------- Staffordshire Engineering Bricks ----------
  {
    sku: "WB-STF-SBA",
    name: "Staffordshire Smooth Blue Class A",
    description:
      "Dense Class A engineering brick, <4.5% water absorption, >125 N/mm² strength. DPC courses, retaining walls, sewers.",
    category: "Engineering Brick",
    colour: "Blue",
    texture: "Smooth",
    packSize: 400,
    basePrice: 768.0,
    stockQty: 130,
    leadTimeDays: 7,
  },
  {
    sku: "WB-STF-SBB",
    name: "Staffordshire Smooth Blue Class B",
    description:
      "Class B engineering brick. High durability, low absorption, suitable for exposed masonry.",
    category: "Engineering Brick",
    colour: "Blue",
    texture: "Smooth",
    packSize: 400,
    basePrice: 682.0,
    stockQty: 200,
    leadTimeDays: 7,
  },
  {
    sku: "WB-STF-SRB",
    name: "Staffordshire Smooth Red Class B",
    description:
      "Class B engineering brick with a smooth red finish. Excellent frost and sulphate resistance.",
    category: "Engineering Brick",
    colour: "Red",
    texture: "Smooth",
    packSize: 400,
    basePrice: 656.0,
    stockQty: 180,
    leadTimeDays: 7,
  },
  {
    sku: "WB-STF-PBB",
    name: "Staffordshire Perforated Blue Class B",
    description:
      "Perforated Class B engineering brick for general-purpose structural masonry and below-DPC works.",
    category: "Engineering Brick",
    colour: "Blue",
    texture: "Smooth",
    packSize: 400,
    basePrice: 648.0,
    stockQty: 220,
    leadTimeDays: 7,
  },

  // ---------- Clay Pavers ----------
  {
    sku: "WB-PEN-COT",
    name: "Penter Cotswold Clay Paver",
    description:
      "Tumbled clay paver with a cream/buff colour mix. Suitable for driveways and pedestrian areas.",
    category: "Clay Paver",
    colour: "Cream",
    texture: "Tumbled",
    packSize: 480,
    basePrice: 895.0,
    stockQty: 60,
    leadTimeDays: 14,
  },
  {
    sku: "WB-PEN-AUT",
    name: "Penter Autumn Red Clay Paver",
    description:
      "Deep red tumbled clay paver. Frost resistant and colourfast for heavily trafficked exterior areas.",
    category: "Clay Paver",
    colour: "Red",
    texture: "Tumbled",
    packSize: 480,
    basePrice: 912.0,
    stockQty: 55,
    leadTimeDays: 14,
  },
];

async function main() {
  console.log("Seeding database...");

  // --- Wipe existing data in dependency order ---
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();

  // --- Insert Wienerberger-style brick catalogue ---
  const products = await Promise.all(
    BRICK_CATALOGUE.map((p) =>
      prisma.product.create({
        data: {
          ...p,
          unit: "pack",
          active: true,
          imageUrl: null,
        },
      })
    )
  );
  console.log(`  Created ${products.length} products`);

  const bySku = new Map(products.map((p) => [p.sku, p]));
  function prod(sku: string) {
    const p = bySku.get(sku);
    if (!p) throw new Error(`Missing product ${sku}`);
    return p;
  }

  // --- Demo customers ---
  const demoPassword = await bcrypt.hash("demo1234", 10);

  const acme = await prisma.customer.create({
    data: {
      email: "demo@acmebuilders.co.uk",
      passwordHash: demoPassword,
      companyName: "Acme Builders Ltd",
      contactName: "Sarah Whitcombe",
      phone: "+44 20 7946 0101",
      addressLine1: "Unit 7, Riverside Trade Park",
      addressLine2: "Thames Road",
      city: "Reading",
      postcode: "RG1 8DB",
      country: "United Kingdom",
      discountPercent: 12,
      creditLimit: 50000,
      accountNumber: "WB-10042",
    },
  });

  const bridgewater = await prisma.customer.create({
    data: {
      email: "orders@bridgewater-construction.co.uk",
      passwordHash: demoPassword,
      companyName: "Bridgewater Construction",
      contactName: "Tom Fielding",
      phone: "+44 161 496 0823",
      addressLine1: "Bridgewater Yard",
      city: "Manchester",
      postcode: "M15 4PS",
      country: "United Kingdom",
      discountPercent: 8.5,
      creditLimit: 25000,
      accountNumber: "WB-10087",
    },
  });

  console.log(
    `  Created customers: ${acme.companyName}, ${bridgewater.companyName}`
  );

  // --- Seed orders for Acme (the main demo account) ---
  const acmeShipping = `${acme.companyName}\n${acme.addressLine1}\n${acme.addressLine2 ?? ""}\n${acme.city} ${acme.postcode}\n${acme.country}`;

  function calcTotals(
    lines: { sku: string; qty: number }[],
    discountPercent: number
  ) {
    let subtotal = 0;
    let discountTotal = 0;
    const items = lines.map((l) => {
      const p = prod(l.sku);
      const unitBase = p.basePrice;
      const unitNet = unitBase * (1 - discountPercent / 100);
      const lineTotal = unitNet * l.qty;
      subtotal += unitBase * l.qty;
      discountTotal += (unitBase - unitNet) * l.qty;
      return {
        productId: p.id,
        sku: p.sku,
        name: p.name,
        quantity: l.qty,
        unitBasePrice: unitBase,
        discountPercent,
        unitNetPrice: unitNet,
        lineTotal,
      };
    });
    return {
      items,
      subtotal,
      discountTotal,
      total: subtotal - discountTotal,
    };
  }

  async function makeOrder(args: {
    orderNumber: string;
    status: OrderStatus;
    orderDate: Date;
    requested: Date;
    scheduled?: Date | null;
    notes?: string;
    lines: { sku: string; qty: number }[];
  }) {
    const t = calcTotals(args.lines, acme.discountPercent);
    return prisma.order.create({
      data: {
        orderNumber: args.orderNumber,
        customerId: acme.id,
        status: args.status,
        orderDate: args.orderDate,
        requestedDelivery: args.requested,
        scheduledDelivery: args.scheduled ?? null,
        shippingAddress: acmeShipping,
        notes: args.notes,
        subtotal: t.subtotal,
        discountTotal: t.discountTotal,
        total: t.total,
        items: { create: t.items },
      },
    });
  }

  await makeOrder({
    orderNumber: "SO-24012",
    status: "DELIVERED",
    orderDate: daysAgo(42),
    requested: daysAgo(30),
    scheduled: daysAgo(29),
    notes: "Deliver to rear gate, call site manager on arrival.",
    lines: [
      { sku: "WB-TER-BRK", qty: 8 },
      { sku: "WB-STF-SRB", qty: 4 },
    ],
  });

  await makeOrder({
    orderNumber: "SO-24018",
    status: "DELIVERED",
    orderDate: daysAgo(21),
    requested: daysAgo(14),
    scheduled: daysAgo(13),
    lines: [{ sku: "WB-TER-WRM", qty: 12 }],
  });

  await makeOrder({
    orderNumber: "SO-24023",
    status: "IN_TRANSIT",
    orderDate: daysAgo(6),
    requested: daysFromNow(1),
    scheduled: daysFromNow(1),
    notes: "Main contractor: Henderson & Sons",
    lines: [
      { sku: "WB-TER-NMT", qty: 6 },
      { sku: "WB-TER-FCH", qty: 4 },
    ],
  });

  await makeOrder({
    orderNumber: "SO-24027",
    status: "SCHEDULED",
    orderDate: daysAgo(2),
    requested: daysFromNow(7),
    scheduled: daysFromNow(8),
    lines: [
      { sku: "WB-PEN-COT", qty: 3 },
      { sku: "WB-PEN-AUT", qty: 3 },
    ],
  });

  await makeOrder({
    orderNumber: "SO-24031",
    status: "CONFIRMED",
    orderDate: daysAgo(1),
    requested: daysFromNow(14),
    lines: [{ sku: "WB-STF-SBA", qty: 10 }],
  });

  await makeOrder({
    orderNumber: "SO-24034",
    status: "PENDING",
    orderDate: new Date(),
    requested: daysFromNow(21),
    notes: "Awaiting confirmation on brick blend sample.",
    lines: [
      { sku: "WB-TER-BRM", qty: 14 },
      { sku: "WB-TER-ARZ", qty: 6 },
    ],
  });

  console.log("  Seeded demo orders for Acme Builders");
  console.log("\nDone. Demo login:");
  console.log("  email:    demo@acmebuilders.co.uk");
  console.log("  password: demo1234");
  console.log("  (12% contract discount)\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
