import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { verifyAccessToken } from "@/lib/auth";
import { getMessages } from "@/lib/i18n";
import { productSchema } from "@/lib/schemas";

// GET — public, anyone can view products
export async function GET(req: NextRequest) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const limit = Math.min(50, parseInt(searchParams.get("limit") ?? "8"));
  const category = searchParams.get("category") ?? "";
  const skip = (page - 1) * limit;

  const filter = category ? { category } : {};

  const [products, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return NextResponse.json({
    products,
    total,
    page,
    limit,
    hasMore: skip + products.length < total,
  });
}

// POST — admin only
export async function POST(req: NextRequest) {
  const lang = req.headers.get("accept-language");
  const m = getMessages(lang);

  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ message: m.auth.unauthorized }, { status: 401 });
  }

  try {
    const user = verifyAccessToken(authHeader.slice(7));
    if (user.role !== "admin") {
      return NextResponse.json({ message: m.product.forbidden }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ message: m.auth.invalidToken }, { status: 401 });
  }

  await connectDB();
  const body = await req.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: m.validation.namePriceRequired, errors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const product = await Product.create(parsed.data);
  return NextResponse.json(product, { status: 201 });
}
