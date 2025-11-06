import { type NextRequest, NextResponse } from "next/server"

// In-memory storage for payment status (in production, use a database)
const paymentStatus = new Map<string, { status: string; timestamp: number }>()

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const transactionId = searchParams.get("transactionId")

  if (!transactionId) {
    return NextResponse.json({ error: "Transaction ID required" }, { status: 400 })
  }

  const status = paymentStatus.get(transactionId)

  if (status) {
    return NextResponse.json({
      transactionId,
      status: status.status,
      paid: status.status === "PAID",
    })
  }

  return NextResponse.json({
    transactionId,
    status: "PENDING",
    paid: false,
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { transactionId, status } = body

    if (!transactionId || !status) {
      return NextResponse.json({ error: "Transaction ID and status required" }, { status: 400 })
    }

    // Store payment status
    paymentStatus.set(transactionId, {
      status,
      timestamp: Date.now(),
    })

    console.log("[v0] Payment status updated:", transactionId, status)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error updating payment status:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
