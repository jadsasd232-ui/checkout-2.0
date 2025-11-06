import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    console.log("[v0] Webhook AmploPay recebido:", JSON.stringify(body, null, 2))

    const { transactionId, status, event } = body

    if (event === "PAYMENT_CONFIRMED" || status === "PAID") {
      console.log("[v0] ✓ Pagamento confirmado para transação:", transactionId)

      await fetch(`${request.nextUrl.origin}/api/check-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId, status: "PAID" }),
      })

      // TODO: Update order status in database
      // TODO: Send confirmation email to customer
      // TODO: Trigger fulfillment process
    }

    // Return 200 OK to acknowledge receipt
    return NextResponse.json({ received: true }, { status: 200 })
  } catch (error) {
    console.error("[v0] Erro ao processar webhook:", error)
    return NextResponse.json(
      {
        error: "Erro ao processar webhook",
        details: String(error),
      },
      { status: 500 },
    )
  }
}
