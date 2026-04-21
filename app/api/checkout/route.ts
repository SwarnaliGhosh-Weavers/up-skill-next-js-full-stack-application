import { NextResponse } from "next/server";
import { withAuth } from "@/lib/withAuth";
import { connectDB } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import stripe from "@/lib/stripe";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

export const POST = withAuth(async (_req, { user }) => {
  await connectDB();

  const cart = await Cart.findOne({ userId: user.id });
  if (!cart || cart.items.length === 0) {
    return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
  }

  // Build Stripe line items
  const lineItems = cart.items.map((item) => ({
    price_data: {
      currency: "usd",
      product_data: {
        name: item.name,
        // Stripe only accepts public HTTPS URLs — skip localhost/relative images
        ...(item.image?.startsWith("https://") ? { images: [item.image] } : {}),
      },
      unit_amount: Math.round(item.price * 100), // cents
    },
    quantity: item.quantity,
  }));

  const total = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  // Create order with pending status first
  const order = await Order.create({
    userId: user.id,
    items: cart.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      price: i.price,
      image: i.image,
      quantity: i.quantity,
    })),
    total,
    status: "pending",
    stripeSessionId: "temp_" + Date.now(), // will be updated below
  });

  // Create Stripe checkout session
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    line_items: lineItems,
    success_url: `${BASE_URL}/orders/${order._id}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${BASE_URL}/?cancelled=true`,
    metadata: {
      orderId: order._id.toString(),
      userId: user.id,
    },
  });

  // Update order with real session ID
  order.stripeSessionId = session.id;
  await order.save();

  return NextResponse.json({ url: session.url });
});
