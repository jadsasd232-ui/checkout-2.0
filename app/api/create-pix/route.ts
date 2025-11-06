import { type NextRequest, NextResponse } from "next/server"

const PUBLIC_KEY = "jvtrafegoads_lx1ha8c9s6rao7c1"
const SECRET_KEY = "ftcpaii20in171ycb3ippi4sqpv2pi9dbti25pi0ccx2lkdpu91fhks25s77t2c9"
const BASE_URL = "https://app.amplopay.com/api/v1"

const MOCK_MODE = false

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    console.log("[v0] Dados recebidos:", JSON.stringify(body, null, 2))

    if (MOCK_MODE) {
      console.log("[v0] Modo simulação ativado - gerando Pix mock")

      await new Promise((resolve) => setTimeout(resolve, 1500))

      return NextResponse.json({
        qrCode:
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        qrCodeText:
          "00020126580014br.gov.bcb.pix0136" +
          Math.random().toString(36).substring(7) +
          "52040000530398654041.005802BR5925NOME DO BENEFICIARIO6014BELO HORIZONTE62070503***63041D3D",
        transactionId: "mock_" + Date.now(),
      })
    }

    const pixPayload = {
      identifier: `order_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      amount: body.amount || body.total || 0,
      client: {
        name: body.payer?.name || body.customerName || body.name || "Cliente",
        email: body.payer?.email || body.customerEmail || body.email || "cliente@email.com",
        phone: body.payer?.phone || body.customerPhone || body.phone || "(00) 00000-0000",
        document: body.payer?.document || body.customerDocument || body.document || body.cpf || "",
      },
      products: body.products || [
        {
          id: "product_1",
          name: body.description || body.productName || "Produto",
          quantity: 1,
          price: body.amount || body.total || 0,
        },
      ],
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      metadata: body.metadata || {},
      callbackUrl: body.callbackUrl || `${request.nextUrl.origin}/api/pix/callback`,
    }

    console.log("[v0] Payload formatado:", JSON.stringify(pixPayload, null, 2))

    const endpoint = `${BASE_URL}/gateway/pix/receive`
    console.log("[v0] Chamando AmploPay:", endpoint)

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-public-key": PUBLIC_KEY,
        "x-secret-key": SECRET_KEY,
      },
      body: JSON.stringify(pixPayload),
    })

    console.log("[v0] Status da resposta:", response.status)

    const responseText = await response.text()
    console.log("[v0] Resposta da API:", responseText.substring(0, 500))

    if (!response.ok) {
      let errorData
      try {
        errorData = JSON.parse(responseText)
      } catch {
        errorData = { message: responseText }
      }

      console.error("[v0] Erro da AmploPay:", errorData)
      return NextResponse.json(
        {
          error: "Erro ao criar pagamento Pix",
          details: errorData,
          status: response.status,
        },
        { status: response.status },
      )
    }

    const data = JSON.parse(responseText)
    console.log("[v0] ✓ Pagamento Pix criado com sucesso!")
    console.log("[v0] Transaction ID:", data.transactionId)

    let qrCodeImage = data.pix?.base64 || data.pix?.image || data.qrCode
    if (qrCodeImage && !qrCodeImage.startsWith("data:")) {
      qrCodeImage = `data:image/png;base64,${qrCodeImage}`
    }

    return NextResponse.json({
      qrCode: qrCodeImage,
      qrCodeText: data.pix?.code || data.qrCodeText,
      transactionId: data.transactionId || data.id,
      status: data.status,
    })
  } catch (error) {
    console.error("[v0] Erro interno:", error)
    return NextResponse.json(
      {
        error: "Erro interno ao processar pagamento",
        details: String(error),
      },
      { status: 500 },
    )
  }
}
