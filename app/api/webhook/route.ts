import { NextRequest, NextResponse } from "next/server";
import stripe from "@/lib/stripe";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import Cart from "@/models/Cart";

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? "";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature") ?? "";

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ message: "Webhook signature invalid" }, { status: 400 });
  }

  await connectDB();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;

    if (orderId) {
      await Order.findByIdAndUpdate(orderId, {
        status: "paid",
        stripePaymentIntentId: session.payment_intent as string,
      });

      // Clear the user's cart after successful payment
      const userId = session.metadata?.userId;
      if (userId) await Cart.findOneAndUpdate({ userId }, { items: [] });
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    if (orderId) await Order.findByIdAndUpdate(orderId, { status: "cancelled" });
  }

  return NextResponse.json({ received: true });
}
