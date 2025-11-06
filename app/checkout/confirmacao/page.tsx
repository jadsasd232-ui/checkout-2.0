"use client"

import { useSearchParams } from "next/navigation"
import { CheckCircle, Package } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export default function ConfirmacaoPage() {
  const searchParams = useSearchParams()
  const transactionId = searchParams.get("transactionId")

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-green-600 text-white py-6 px-4">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-extrabold text-center">Pedido Confirmado</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <Card className="shadow-lg">
          <CardContent className="p-8 space-y-6">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <CheckCircle className="w-24 h-24 text-green-600" />
              </div>

              <h2 className="text-3xl font-extrabold text-gray-900">✅ Pedido confirmado!</h2>

              <p className="text-xl text-gray-700 font-semibold">Obrigado pela sua compra.</p>

              <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6 mt-6">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <Package className="w-8 h-8 text-green-600" />
                  <p className="text-lg font-bold text-gray-900">Informações de Entrega</p>
                </div>
                <p className="text-base text-gray-700 font-semibold">
                  Seu pedido chegará entre <span className="font-extrabold text-green-700">2 a 7 dias úteis</span> via
                  Correios.
                </p>
              </div>

              {transactionId && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-6">
                  <p className="text-sm text-gray-600 font-semibold">
                    Número do pedido: <span className="font-bold text-gray-900">{transactionId}</span>
                  </p>
                </div>
              )}

              <div className="pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-600 font-semibold">
                  Você receberá um e-mail de confirmação com os detalhes do seu pedido e o código de rastreamento assim
                  que o produto for despachado.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <footer className="mt-12 py-6 border-t border-gray-300 text-center">
        <p className="text-sm text-gray-600 font-semibold">
          E-mail de suporte:{" "}
          <a href="mailto:contato@redsilverpanelas.com" className="text-blue-600 hover:underline">
            contato@redsilverpanelas.com
          </a>
        </p>
      </footer>
    </div>
  )
}
