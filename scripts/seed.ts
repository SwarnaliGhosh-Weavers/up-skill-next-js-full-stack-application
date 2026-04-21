import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import * as dotenv from "fs";

// Load .env.local manually
const envFile = dotenv.readFileSync(".env.local", "utf-8");
for (const line of envFile.split("\n")) {
  const [key, ...rest] = line.split("=");
  if (key && rest.length) process.env[key.trim()] = rest.join("=").trim();
}

const MONGODB_URI = process.env.MONGODB_URI as string;
if (!MONGODB_URI) throw new Error("MONGODB_URI not found in .env.local");

// ── Inline schemas (avoid Next.js model cache issues) ──────────────────────
const ProductSchema = new mongoose.Schema(
  {
    name: String,
    description: { type: String, default: "" },
    price: Number,
    category: { type: String, default: "Uncategorized" },
    image: { type: String, default: "" },
    stock: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    passwordHash: String,
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    refreshToken: { type: String, default: null },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", ProductSchema);
const User = mongoose.model("User", UserSchema);

// ── Seed data ──────────────────────────────────────────────────────────────
const products = [
  {
    name: "Wireless Headphones",
    description: "Premium noise-cancelling over-ear headphones.",
    price: 99.99,
    category: "Electronics",
    image: "https://placehold.co/400x400?text=Headphones",
    stock: 50,
  },
  {
    name: "Running Shoes",
    description: "Lightweight and breathable running shoes.",
    price: 59.99,
    category: "Footwear",
    image: "https://placehold.co/400x400?text=Shoes",
    stock: 120,
  },
  {
    name: "Backpack",
    description: "Durable 30L hiking backpack with laptop compartment.",
    price: 45.0,
    category: "Bags",
    image: "https://placehold.co/400x400?text=Backpack",
    stock: 75,
  },
  {
    name: "Mechanical Keyboard",
    description: "TKL mechanical keyboard with RGB lighting.",
    price: 79.99,
    category: "Electronics",
    image: "https://placehold.co/400x400?text=Keyboard",
    stock: 30,
  },
  {
    name: "Coffee Mug",
    description: "Insulated stainless steel travel mug, 16oz.",
    price: 19.99,
    category: "Kitchen",
    image: "https://placehold.co/400x400?text=Mug",
    stock: 200,
  },
  {
    name: "Smart Watch",
    description: "Fitness tracking smartwatch with heart rate monitor.",
    price: 129.99,
    category: "Electronics",
    image: "https://placehold.co/400x400?text=Smartwatch",
    stock: 60,
  },
  {
    name: "Bluetooth Speaker",
    description: "Portable speaker with deep bass and waterproof design.",
    price: 39.99,
    category: "Electronics",
    image: "https://placehold.co/400x400?text=Speaker",
    stock: 90,
  },
  {
    name: "Laptop Stand",
    description: "Adjustable aluminum stand for laptops up to 15 inches.",
    price: 29.99,
    category: "Accessories",
    image: "https://placehold.co/400x400?text=Laptop+Stand",
    stock: 110,
  },
  {
    name: "Gaming Mouse",
    description: "Ergonomic mouse with customizable DPI settings.",
    price: 25.99,
    category: "Electronics",
    image: "https://placehold.co/400x400?text=Mouse",
    stock: 80,
  },
  {
    name: "Desk Lamp",
    description: "LED desk lamp with brightness control.",
    price: 22.5,
    category: "Home",
    image: "https://placehold.co/400x400?text=Lamp",
    stock: 140,
  },
  {
    name: "Water Bottle",
    description: "1L BPA-free reusable water bottle.",
    price: 14.99,
    category: "Fitness",
    image: "https://placehold.co/400x400?text=Bottle",
    stock: 180,
  },
  {
    name: "Yoga Mat",
    description: "Non-slip yoga mat with extra cushioning.",
    price: 24.99,
    category: "Fitness",
    image: "https://placehold.co/400x400?text=Yoga+Mat",
    stock: 100,
  },
  {
    name: "Sunglasses",
    description: "UV-protected stylish sunglasses.",
    price: 34.99,
    category: "Accessories",
    image: "https://placehold.co/400x400?text=Sunglasses",
    stock: 70,
  },
  {
    name: "Wrist Watch",
    description: "Classic analog wrist watch with leather strap.",
    price: 49.99,
    category: "Accessories",
    image: "https://placehold.co/400x400?text=Watch",
    stock: 65,
  },
  {
    name: "Office Chair",
    description: "Ergonomic office chair with lumbar support.",
    price: 149.99,
    category: "Furniture",
    image: "https://placehold.co/400x400?text=Chair",
    stock: 40,
  },
  {
    name: "Notebook",
    description: "A5 size ruled notebook for daily use.",
    price: 6.99,
    category: "Stationery",
    image: "https://placehold.co/400x400?text=Notebook",
    stock: 300,
  },
  {
    name: "Pen Set",
    description: "Premium ballpoint pen set of 5.",
    price: 9.99,
    category: "Stationery",
    image: "https://placehold.co/400x400?text=Pens",
    stock: 250,
  },
  {
    name: "Electric Kettle",
    description: "1.5L fast boiling electric kettle.",
    price: 34.5,
    category: "Kitchen",
    image: "https://placehold.co/400x400?text=Kettle",
    stock: 85,
  },
  {
    name: "Blender",
    description: "Multi-purpose blender with 3 speed settings.",
    price: 59.99,
    category: "Kitchen",
    image: "https://placehold.co/400x400?text=Blender",
    stock: 55,
  },
  {
    name: "T-shirt",
    description: "100% cotton casual t-shirt.",
    price: 15.99,
    category: "Clothing",
    image: "https://placehold.co/400x400?text=Tshirt",
    stock: 200,
  },
  {
    name: "Jeans",
    description: "Slim fit denim jeans.",
    price: 39.99,
    category: "Clothing",
    image: "https://placehold.co/400x400?text=Jeans",
    stock: 95,
  },
  {
    name: "Jacket",
    description: "Warm winter jacket with hood.",
    price: 79.99,
    category: "Clothing",
    image: "https://placehold.co/400x400?text=Jacket",
    stock: 60,
  },
  {
    name: "Power Bank",
    description: "10000mAh fast charging power bank.",
    price: 27.99,
    category: "Electronics",
    image: "https://unsplash.com/photos/a-silver-electronic-device-sitting-on-top-of-a-white-table-CY4mVpRvPxc",
    stock: 130,
  },
  {
    name: "USB Cable",
    description: "Durable fast charging USB-C cable.",
    price: 8.99,
    category: "Accessories",
    image: "https://unsplash.com/photos/black-usb-cable-on-white-table-RWxeE7wu1T8",
    stock: 220,
  },
  {
    name: "Router",
    description: "Dual-band high-speed WiFi router.",
    price: 69.99,
    category: "Electronics",
    image: "https://unsplash.com/photos/a-couple-of-routers-sitting-on-top-of-a-table-6ZXP-5-jJts",
    stock: 45,
  },
  {
    name: "Table",
    description: "Wooden study table with storage.",
    price: 119.99,
    category: "Furniture",
    image: "https://unsplash.com/photos/brown-wooden-table-nME9TubZtSo",
    stock: 25,
  },
  {
    name: "Wall Clock",
    description: "Modern design silent wall clock.",
    price: 18.99,
    category: "Home",
    image: "https://unsplash.com/photos/round-analog-wall-clock-pointing-at-1009-L0xOtAnv94Y",
    stock: 150,
  },
  {
    name: "Curtains",
    description: "Blackout curtains for bedroom.",
    price: 44.99,
    category: "Home",
    image: "https://placehold.co/400x400?text=Curtains",
    stock: 70,
  },
  {
    name: "Bed Sheet",
    description: "Soft cotton double bed sheet set.",
    price: 29.99,
    category: "Home",
    image: "https://unsplash.com/photos/a-bed-with-two-pillows-and-a-blanket-on-top-of-it-F8WOm4tdm2I",
    stock: 90,
  },
  {
    name: "Hair Dryer",
    description: "Compact hair dryer with heat settings.",
    price: 21.99,
    category: "Personal Care",
    image: "https://unsplash.com/photos/black-pen-beside-gold-and-silver-key-lJFLGirYwV0",
    stock: 85,
  }
];

const users = [
  {
    name: "Admin User",
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
  },
  {
    name: "Jane Doe",
    email: "jane@example.com",
    password: "password123",
    role: "customer",
  },
  {
    name: "John Smith",
    email: "john@example.com",
    password: "password123",
    role: "customer",
  },
];

// ── Run seed ───────────────────────────────────────────────────────────────
async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  // Clear existing data
  // await Product.deleteMany({});
  // await User.deleteMany({});
  console.log("Cleared existing products and users");

  // Insert products
  await Product.insertMany(products);
  console.log(`Seeded ${products.length} products`);

  // Hash passwords and insert users
  const hashedUsers = await Promise.all(
    users.map(async ({ name, email, password, role }) => ({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role,
    }))
  );
  await User.insertMany(hashedUsers);
  console.log(`Seeded ${users.length} users`);

  console.log("\nSeed credentials:");
  users.forEach((u) => console.log(`  ${u.role} — ${u.email} / ${u.password}`));

  await mongoose.disconnect();
  console.log("\nDone.");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
