import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const booking = await prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        passengerId: true,
        finikTxId: true,
        ticketCode: true,
        totalPrice: true,
        seatNumbers: true,
        createdAt: true,
        trip: {
          select: {
            fromCity: true,
            toCity: true,
            date: true,
            departureTime: true,
            driver: {
              select: {
                phone: true,
                carModel: true,
                carNumber: true,
              },
            },
          },
        },
        payment: {
          select: {
            finikTxId: true,
            createdAt: true,
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (booking.passengerId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ booking });
  } catch (err) {
    console.error("[tickets/status] DB error:", err);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}
