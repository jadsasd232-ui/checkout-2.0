"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Copy, Check, Truck, Package } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface AddressData {
  logradouro: string
  bairro: string
  localidade: string
  uf: string
}

interface PixResponse {
  qrCode: string
  qrCodeText: string
  transactionId: string
}

const kitNames: Record<string, string> = {
  leve2: "Leve 2",
  leve4pague2a: "Leve 4, Pague 2A",
  leve4pague2b: "Leve 4, Pague 2B",
  leve6pague3: "Leve 6, Pague 3",
  leve8pague4a: "Leve 8, Pague 4A",
  leve8pague4b: "Leve 8, Pague 4B",
  kitlancamentos: "Kit Lançamentos",
  leve10pague5: "Leve 10, Pague 5",
  leve10pague6: "Leve 10, Pague 6",
  leve11pague7: "Leve 11, Pague 7",
  leve12pague7: "Leve 12, Pague 7",
  leve14pague8: "Leve 14, Pague 8",
  leve15pague9: "Leve 15, Pague 9",
}

export default function CheckoutForm() {
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const kitId = searchParams.get("kit") || searchParams.get("produto") || ""
  const productName = kitNames[kitId] || kitId || "Produto"
  const productValue = Number.parseFloat(searchParams.get("valor") || "0")

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    cpf: "",
    zipcode: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
  })

  const [orderBumps, setOrderBumps] = useState({
    bonus1: false,
    bonus2: false,
    bonus3: false,
    bonus4: false,
    bonus5: false,
  })

  const [selectedShipping, setSelectedShipping] = useState<"free" | "express" | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingCep, setLoadingCep] = useState(false)
  const [pixData, setPixData] = useState<PixResponse | null>(null)
  const [copied, setCopied] = useState(false)
  const [countdown, setCountdown] = useState(600)

  const orderBumpPrices = {
    bonus1: 47.0,
    bonus2: 87.0,
    bonus3: 177.75,
    bonus4: 339.2,
    bonus5: 243.2,
  }

  const orderBumpTotal = Object.entries(orderBumps).reduce((total, [key, checked]) => {
    if (checked) {
      return total + orderBumpPrices[key as keyof typeof orderBumpPrices]
    }
    return total
  }, 0)

  const shippingCost = selectedShipping === "express" ? 10.99 : 0
  const totalAmount = productValue + orderBumpTotal + shippingCost

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 0) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!pixData?.transactionId) return

    const checkPayment = async () => {
      try {
        const response = await fetch(`/api/check-payment?transactionId=${pixData.transactionId}`)
        const data = await response.json()

        if (data.paid) {
          console.log("[v0] Payment confirmed, redirecting...")
          window.location.href = `/checkout/confirmacao?transactionId=${pixData.transactionId}`
        }
      } catch (error) {
        console.error("[v0] Error checking payment:", error)
      }
    }

    // Check payment status every 3 seconds
    const interval = setInterval(checkPayment, 3000)

    return () => clearInterval(interval)
  }, [pixData])

  const hours = Math.floor(countdown / 3600)
  const minutes = Math.floor((countdown % 3600) / 60)
  const seconds = countdown % 60

  const scrollToCheckout = () => {
    const form = document.querySelector("form")
    if (form) {
      form.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const handleCepChange = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, "")
    setFormData((prev) => ({ ...prev, zipcode: cleanCep }))

    if (cleanCep.length === 8) {
      setLoadingCep(true)
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`)
        const data: AddressData = await response.json()

        if (!("erro" in data)) {
          setFormData((prev) => ({
            ...prev,
            street: data.logradouro,
            neighborhood: data.bairro,
            city: data.localidade,
            state: data.uf,
          }))
        } else {
          toast({
            title: "CEP não encontrado",
            description: "Verifique o CEP digitado",
            variant: "destructive",
          })
        }
      } catch (error) {
        toast({
          title: "Erro ao buscar CEP",
          description: "Tente novamente",
          variant: "destructive",
        })
      } finally {
        setLoadingCep(false)
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedShipping) {
      toast({
        title: "Selecione uma opção de frete",
        description: "Escolha entre Frete Grátis ou Frete Expresso",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    try {
      const selectedBonuses = Object.entries(orderBumps)
        .filter(([_, checked]) => checked)
        .map(([key]) => {
          switch (key) {
            case "bonus1":
              return "Moedor de Sal e Pimenta"
            case "bonus2":
              return "Organizador de Panelas"
            case "bonus3":
              return "Forma de Assar 36 x 24,5 x 5,5"
            case "bonus4":
              return "Panela Grande 28cm + Tampa 28cm"
            case "bonus5":
              return "Frigideira Pequena 20cm + Tampa 20cm"
            default:
              return ""
          }
        })
        .filter(Boolean)
        .join(", ")

      const description = selectedBonuses ? `${productName} + ${selectedBonuses}` : productName

      const response = await fetch("/api/create-pix", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: totalAmount,
          payer: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            document: formData.cpf,
          },
          address: {
            zipcode: formData.zipcode,
            street: formData.street,
            number: formData.number,
            complement: formData.complement,
            neighborhood: formData.neighborhood,
            city: formData.city,
            state: formData.state,
          },
          description,
        }),
      })

      if (!response.ok) {
        throw new Error("Erro ao gerar Pix")
      }

      const data = await response.json()
      setPixData(data)

      toast({
        title: "Pix gerado com sucesso!",
        description: "Escaneie o QR Code abaixo para finalizar o pagamento",
      })
    } catch (error) {
      toast({
        title: "Erro ao processar pagamento",
        description: "Tente novamente em alguns instantes",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const copyPixCode = () => {
    if (pixData?.qrCodeText) {
      navigator.clipboard.writeText(pixData.qrCodeText)
      setCopied(true)
      toast({
        title: "Código copiado!",
        description: "Cole no seu app de pagamento",
      })
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (pixData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-[#2d3748] text-white py-6 px-4">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-2xl font-extrabold text-center">Pagamento Pix Gerado</h1>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-12">
          <Card className="shadow-lg">
            <CardContent className="p-8 space-y-6">
              <div className="text-center">
                <div className="mx-auto mb-4 flex justify-center">
                  <img
                    src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-aUVyO8YWASvBUa7RRU7O4MOAzttyuy.png"
                    alt="Pix"
                    className="h-24 object-contain"
                  />
                </div>
                <h2 className="text-2xl font-extrabold mb-2">Pedido Confirmado!</h2>
                <p className="text-gray-600 font-semibold">Escaneie o QR Code abaixo para finalizar o pagamento</p>
              </div>

              <div className="bg-white p-6 rounded-lg border-2 border-gray-200 flex justify-center">
                <img src={pixData.qrCode || "/placeholder.svg"} alt="QR Code Pix" className="w-64 h-64" />
              </div>

              <div className="space-y-2">
                <Label className="text-base font-bold">Ou copie o código Pix:</Label>
                <div className="flex gap-2">
                  <Input value={pixData.qrCodeText} readOnly className="font-mono text-sm bg-gray-50" />
                  <Button onClick={copyPixCode} className="bg-green-600 hover:bg-green-700" size="icon">
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg space-y-3 border border-gray-200">
                <div className="flex justify-between text-base">
                  <span className="text-gray-700 font-bold">Produto:</span>
                  <span className="font-bold">{productName}</span>
                </div>
                {orderBumps.bonus1 && (
                  <div className="flex justify-between text-base">
                    <span className="text-gray-700 font-bold">Moedor de Sal e Pimenta:</span>
                    <span className="font-bold">R$ {orderBumpPrices.bonus1.toFixed(2)}</span>
                  </div>
                )}
                {orderBumps.bonus2 && (
                  <div className="flex justify-between text-base">
                    <span className="text-gray-700 font-bold">Organizador de Panelas:</span>
                    <span className="font-bold">R$ {orderBumpPrices.bonus2.toFixed(2)}</span>
                  </div>
                )}
                {orderBumps.bonus3 && (
                  <div className="flex justify-between text-base">
                    <span className="text-gray-700 font-bold">Forma de Assar:</span>
                    <span className="font-bold">R$ {orderBumpPrices.bonus3.toFixed(2)}</span>
                  </div>
                )}
                {orderBumps.bonus4 && (
                  <div className="flex justify-between text-base">
                    <span className="text-gray-700 font-bold">Panela Grande 28cm:</span>
                    <span className="font-bold">R$ {orderBumpPrices.bonus4.toFixed(2)}</span>
                  </div>
                )}
                {orderBumps.bonus5 && (
                  <div className="flex justify-between text-base">
                    <span className="text-gray-700 font-bold">Frigideira Pequena 20cm:</span>
                    <span className="font-bold">R$ {orderBumpPrices.bonus5.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base">
                  <span className="text-gray-700 font-bold">Frete:</span>
                  <span className="font-bold">
                    {selectedShipping === "free" ? "Grátis" : `R$ ${shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-2xl font-extrabold pt-3 border-t-2 border-gray-300">
                  <span>Total:</span>
                  <span className="text-green-600">R$ {totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <p className="text-sm text-gray-600 font-semibold text-center">
                Após o pagamento, você receberá a confirmação por e-mail
              </p>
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-red-600 text-white py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6">
          <div className="text-center md:text-right">
            <p className="text-xl md:text-2xl font-extrabold tracking-wide">OFERTA ESPECIAL! TERMINA EM 10 MINUTOS:</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white text-black rounded-lg px-4 py-2 min-w-[70px] text-center">
              <div className="text-2xl font-bold">{hours.toString().padStart(2, "0")}</div>
              <div className="text-xs font-semibold">Horas</div>
            </div>
            <div className="bg-white text-black rounded-lg px-4 py-2 min-w-[70px] text-center">
              <div className="text-2xl font-bold">{minutes.toString().padStart(2, "0")}</div>
              <div className="text-xs font-semibold">Minutos</div>
            </div>
            <div className="bg-white text-black rounded-lg px-4 py-2 min-w-[70px] text-center">
              <div className="text-2xl font-bold">{seconds.toString().padStart(2, "0")}</div>
              <div className="text-xs font-semibold">Segundos</div>
            </div>
          </div>

          <button
            onClick={scrollToCheckout}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-colors whitespace-nowrap"
          >
            Comprar agora ↓
          </button>
        </div>
      </div>

      <div className="w-full flex justify-center bg-white">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-I7c97hqQcK5hLfMbn57w3djlQEvvRg.png"
          alt="Red Silver - Kit de Panelas"
          className="w-full md:max-w-4xl lg:max-w-5xl h-auto object-contain"
        />
      </div>

      <div className="w-full mt-4 bg-black py-2">
        {/* Mobile version */}
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Captura%20de%20Tela%202025-11-05%20a%CC%80s%2017.29.41-BiFYiCV4AjQxELeSQr5fGIKEkB9u5R.png"
          alt="Black Friday Antecipada"
          className="block md:hidden w-full h-auto object-contain"
        />
        {/* Desktop version */}
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-PZZ00Jzy3ISPjO3GtS0fRp3n1QMGku.png"
          alt="Black Friday Antecipada"
          className="hidden md:block w-full h-auto object-contain"
        />
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Coluna 1: Dados Pessoais */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-extrabold mb-6 pb-3 border-b-2 border-gray-200">1. Dados Pessoais</h2>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-sm font-semibold text-gray-900">
                      Nome Completo
                    </Label>
                    <Input
                      id="name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Ex: Marcos Silva"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email" className="text-sm font-semibold text-gray-900">
                      E-mail
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="Ex: joao@email.com"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone" className="text-sm font-semibold text-gray-900">
                      Celular com DDD
                    </Label>
                    <Input
                      id="phone"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="(xx) xxxxx-xxxx"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="cpf" className="text-sm font-semibold text-gray-900">
                      CPF
                    </Label>
                    <Input
                      id="cpf"
                      required
                      value={formData.cpf}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "")
                        let formatted = value
                        if (value.length > 3) {
                          formatted = value.slice(0, 3) + "." + value.slice(3)
                        }
                        if (value.length > 6) {
                          formatted = formatted.slice(0, 7) + "." + value.slice(6)
                        }
                        if (value.length > 9) {
                          formatted = formatted.slice(0, 11) + "-" + value.slice(9, 11)
                        }
                        setFormData((prev) => ({ ...prev, cpf: formatted }))
                      }}
                      placeholder="000.000.000-00"
                      maxLength={14}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="zipcode" className="text-sm font-semibold text-gray-900">
                      CEP
                    </Label>
                    <div className="relative">
                      <Input
                        id="zipcode"
                        required
                        value={formData.zipcode}
                        onChange={(e) => handleCepChange(e.target.value)}
                        placeholder="Ex: 01234-567"
                        maxLength={9}
                        className="mt-1"
                      />
                      {loadingCep && <Loader2 className="absolute right-3 top-4 w-4 h-4 animate-spin text-gray-400" />}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="street" className="text-sm font-semibold text-gray-900">
                      Endereço
                    </Label>
                    <Input
                      id="street"
                      required
                      value={formData.street}
                      onChange={(e) => setFormData((prev) => ({ ...prev, street: e.target.value }))}
                      placeholder="Rua, Avenida..."
                      className="mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="number" className="text-sm font-semibold text-gray-900">
                        Número
                      </Label>
                      <Input
                        id="number"
                        required
                        value={formData.number}
                        onChange={(e) => setFormData((prev) => ({ ...prev, number: e.target.value }))}
                        placeholder="123"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="complement" className="text-sm font-semibold text-gray-900">
                        Complemento
                      </Label>
                      <Input
                        id="complement"
                        value={formData.complement}
                        onChange={(e) => setFormData((prev) => ({ ...prev, complement: e.target.value }))}
                        placeholder="Apto, Bloco..."
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="neighborhood" className="text-sm font-semibold text-gray-900">
                      Bairro
                    </Label>
                    <Input
                      id="neighborhood"
                      required
                      value={formData.neighborhood}
                      onChange={(e) => setFormData((prev) => ({ ...prev, neighborhood: e.target.value }))}
                      placeholder="Centro"
                      className="mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city" className="text-sm font-semibold text-gray-900">
                        Cidade
                      </Label>
                      <Input
                        id="city"
                        required
                        value={formData.city}
                        onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
                        placeholder="São Paulo"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="state" className="text-sm font-semibold text-gray-900">
                        Estado
                      </Label>
                      <Input
                        id="state"
                        required
                        value={formData.state}
                        onChange={(e) => setFormData((prev) => ({ ...prev, state: e.target.value }))}
                        placeholder="Selecione"
                        maxLength={2}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  {formData.zipcode.length === 8 && (
                    <div className="pt-4 border-t-2 border-gray-200">
                      <Label className="text-base font-semibold text-gray-900 mb-3 block">Opções de Frete</Label>
                      <div className="space-y-3">
                        <div
                          onClick={() => setSelectedShipping("free")}
                          className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                            selectedShipping === "free"
                              ? "border-green-500 bg-green-50"
                              : "border-gray-300 hover:border-gray-400"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0">
                              <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                  selectedShipping === "free" ? "border-green-500 bg-green-500" : "border-gray-400"
                                }`}
                              >
                                {selectedShipping === "free" && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                              </div>
                            </div>
                            <Package className="w-8 h-8 text-gray-600" />
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900">Frete Grátis</p>
                              <p className="text-sm text-gray-600 font-medium">Entrega padrão (5 a 12 dias úteis)</p>
                            </div>
                            <div className="text-right">
                              <p className="font-extrabold text-green-600">R$ 0,00</p>
                            </div>
                          </div>
                        </div>

                        <div
                          onClick={() => setSelectedShipping("express")}
                          className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                            selectedShipping === "express"
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-300 hover:border-gray-400"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0">
                              <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                  selectedShipping === "express" ? "border-blue-500 bg-blue-500" : "border-gray-400"
                                }`}
                              >
                                {selectedShipping === "express" && (
                                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                                )}
                              </div>
                            </div>
                            <Truck className="w-8 h-8 text-blue-600" />
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900">Frete Expresso</p>
                              <p className="text-sm text-gray-600 font-medium">Correios Sedex (2 a 7 dias úteis)</p>
                            </div>
                            <div className="text-right">
                              <p className="font-extrabold text-blue-600">R$ 10,99</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Coluna 2: Forma de Pagamento e Compra Junta */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-extrabold mb-6 pb-3 border-b-2 border-gray-200">2. Forma de Pagamento</h2>

                <div className="bg-gray-50 border-2 border-gray-300 rounded-lg p-6 text-center">
                  <div className="flex justify-center mb-4">
                    <img
                      src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-x3fmMTdonG4qzyYAuU0ZZ7jGSefW9N.png"
                      alt="Pix"
                      className="h-32 object-contain"
                    />
                  </div>
                  <p className="text-sm text-gray-700 font-semibold leading-relaxed">
                    Com Pix seu pagamento é aprovado em segundos e o envio do pedido é imediato. Para finalizar, clique
                    no botão abaixo "Finalizar Pedido" e siga as instruções que serão exibidas na tela.
                  </p>
                </div>

                <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-700 font-bold">Produto:</span>
                    <span className="font-bold">{productName}</span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-extrabold text-green-600">
                    <span>Valor:</span>
                    <span>R$ {productValue.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-extrabold mb-4">Compra Junta:</h2>

                <div className="space-y-3">
                  {/* Order Bump 1 */}
                  <div className="border-2 border-gray-300 rounded-lg p-4 bg-white hover:border-gray-400 transition-colors">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="order-bump-1"
                        checked={orderBumps.bonus1}
                        onCheckedChange={(checked) =>
                          setOrderBumps((prev) => ({ ...prev, bonus1: checked as boolean }))
                        }
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label htmlFor="order-bump-1" className="cursor-pointer">
                          <div className="flex items-start gap-3">
                            <img
                              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-RM5RfXwdKl0DvPMhaGLkfF1NW8AKmQ.png"
                              alt="Moedor de Sal e Pimenta"
                              className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                            />
                            <div>
                              <p className="font-extrabold text-gray-800 mb-1">Moedor de Sal e Pimenta</p>
                              <p className="text-sm text-gray-600 font-semibold mb-2">
                                Tempere suas receitas com praticidade e estilo usando o Moedor de Sal e Pimenta
                                RedSilver.
                              </p>
                              <div className="flex items-baseline gap-2">
                                <span className="text-sm text-gray-500 font-bold line-through">De: R$ 129,33</span>
                                <span className="text-xl font-black text-red-600">
                                  Por: R$ {orderBumpPrices.bonus1.toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Order Bump 2 */}
                  <div className="border-2 border-gray-300 rounded-lg p-4 bg-white hover:border-gray-400 transition-colors">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="order-bump-2"
                        checked={orderBumps.bonus2}
                        onCheckedChange={(checked) =>
                          setOrderBumps((prev) => ({ ...prev, bonus2: checked as boolean }))
                        }
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label htmlFor="order-bump-2" className="cursor-pointer">
                          <div className="flex items-start gap-3">
                            <img
                              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-V4itkucnuYdFwIhjlH6tVPpG33mATY.png"
                              alt="Organizador de Panelas"
                              className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                            />
                            <div>
                              <p className="font-extrabold text-gray-800 mb-1">Organizador de Panelas</p>
                              <p className="text-sm text-gray-600 font-semibold mb-2">
                                Mantenha suas panelas e tampas sempre em ordem com este prático organizador ajustável. *
                                panelas não inclusas
                              </p>
                              <div className="flex items-baseline gap-2">
                                <span className="text-sm text-gray-500 font-bold line-through">De: R$ 169,33</span>
                                <span className="text-xl font-black text-red-600">
                                  Por: R$ {orderBumpPrices.bonus2.toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Order Bump 3 */}
                  <div className="border-2 border-gray-300 rounded-lg p-4 bg-white hover:border-gray-400 transition-colors">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="order-bump-3"
                        checked={orderBumps.bonus3}
                        onCheckedChange={(checked) =>
                          setOrderBumps((prev) => ({ ...prev, bonus3: checked as boolean }))
                        }
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label htmlFor="order-bump-3" className="cursor-pointer">
                          <div className="flex items-start gap-3">
                            <img
                              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-tN9ebTOYM3WvwFypA7oIE9BFSErSvI.png"
                              alt="Forma de Assar"
                              className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                            />
                            <div>
                              <p className="font-extrabold text-gray-800 mb-1">Forma de Assar 36 x 24,5 x 5,5</p>
                              <p className="text-sm text-gray-600 font-semibold mb-2">
                                Não precisa untar! Mesmo antiaderente das panelas.
                              </p>
                              <div className="flex items-baseline gap-2">
                                <span className="text-sm text-gray-500 font-bold line-through">De: R$ 237,00</span>
                                <span className="text-xl font-black text-red-600">
                                  Por: R$ {orderBumpPrices.bonus3.toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Order Bump 4 */}
                  <div className="border-2 border-gray-300 rounded-lg p-4 bg-white hover:border-gray-400 transition-colors">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="order-bump-4"
                        checked={orderBumps.bonus4}
                        onCheckedChange={(checked) =>
                          setOrderBumps((prev) => ({ ...prev, bonus4: checked as boolean }))
                        }
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label htmlFor="order-bump-4" className="cursor-pointer">
                          <div className="flex items-start gap-3">
                            <img
                              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-YLoa0tZO3NQwuBrSxOWLSb6KRAcwc6.png"
                              alt="Panela Grande 28cm"
                              className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                            />
                            <div>
                              <p className="font-extrabold text-gray-800 mb-1">Panela Grande 28cm + Tampa 28cm</p>
                              <p className="text-sm text-gray-600 font-semibold mb-2">
                                Capacidade maior para atender toda família.
                              </p>
                              <div className="flex items-baseline gap-2">
                                <span className="text-sm text-gray-500 font-bold line-through">De: R$ 484,57</span>
                                <span className="text-xl font-black text-red-600">
                                  Por: R$ {orderBumpPrices.bonus4.toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Order Bump 5 */}
                  <div className="border-2 border-gray-300 rounded-lg p-4 bg-white hover:border-gray-400 transition-colors">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="order-bump-5"
                        checked={orderBumps.bonus5}
                        onCheckedChange={(checked) =>
                          setOrderBumps((prev) => ({ ...prev, bonus5: checked as boolean }))
                        }
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label htmlFor="order-bump-5" className="cursor-pointer">
                          <div className="flex items-start gap-3">
                            <img
                              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-pteblx529NKzCByAAMVQS3qEzC5ClE.png"
                              alt="Frigideira Pequena 20cm"
                              className="w-20 h-20 object-cover rounded-lg border border-gray-300"
                            />
                            <div>
                              <p className="font-extrabold text-gray-800 mb-1">Frigideira Pequena 20cm + Tampa 20cm</p>
                              <p className="text-sm text-gray-600 font-semibold mb-2">Perfeita para porções menores.</p>
                              <div className="flex items-baseline gap-2">
                                <span className="text-sm text-gray-500 font-bold line-through">De: R$ 304,00</span>
                                <span className="text-xl font-black text-red-600">
                                  Por: R$ {orderBumpPrices.bonus5.toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-base">
                    <span className="text-gray-700 font-bold">Subtotal:</span>
                    <span className="font-bold">R$ {productValue.toFixed(2)}</span>
                  </div>
                  {orderBumps.bonus1 && (
                    <div className="flex justify-between text-base">
                      <span className="font-bold text-gray-700">Moedor de Sal e Pimenta:</span>
                      <span className="font-black text-red-600">R$ {orderBumpPrices.bonus1.toFixed(2)}</span>
                    </div>
                  )}
                  {orderBumps.bonus2 && (
                    <div className="flex justify-between text-base">
                      <span className="font-bold text-gray-700">Organizador de Panelas:</span>
                      <span className="font-black text-red-600">R$ {orderBumpPrices.bonus2.toFixed(2)}</span>
                    </div>
                  )}
                  {orderBumps.bonus3 && (
                    <div className="flex justify-between text-base">
                      <span className="font-bold text-gray-700">Forma de Assar:</span>
                      <span className="font-black text-red-600">R$ {orderBumpPrices.bonus3.toFixed(2)}</span>
                    </div>
                  )}
                  {orderBumps.bonus4 && (
                    <div className="flex justify-between text-base">
                      <span className="font-bold text-gray-700">Panela Grande 28cm:</span>
                      <span className="font-black text-red-600">R$ {orderBumpPrices.bonus4.toFixed(2)}</span>
                    </div>
                  )}
                  {orderBumps.bonus5 && (
                    <div className="flex justify-between text-base">
                      <span className="font-bold text-gray-700">Frigideira Pequena 20cm:</span>
                      <span className="font-black text-red-600">R$ {orderBumpPrices.bonus5.toFixed(2)}</span>
                    </div>
                  )}
                  {selectedShipping && (
                    <div className="flex justify-between text-base text-blue-600">
                      <span className="font-bold">Frete:</span>
                      <span className="font-bold">
                        {selectedShipping === "free" ? "Grátis" : `R$ ${shippingCost.toFixed(2)}`}
                      </span>
                    </div>
                  )}
                  <div className="border-t-2 border-gray-300 pt-3 flex justify-between text-2xl font-extrabold">
                    <span>Total:</span>
                    <span className="text-green-600">R$ {totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full text-xl font-black bg-green-600 hover:bg-green-700 h-16 tracking-wide"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    "COMPRAR AGORA"
                  )}
                </Button>

                <div className="mt-4 flex justify-center">
                  <img
                    src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-uUmHp665zGUpltAGzMLvDryV5qlVbw.png"
                    alt="Ambiente Seguro"
                    className="h-16 object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </form>

        <footer className="mt-12 py-6 border-t border-gray-300 text-center">
          <p className="text-sm text-gray-600 font-semibold">
            E-mail de suporte:{" "}
            <a href="mailto:contato@redsilverpanelas.com" className="text-blue-600 hover:underline">
              contato@redsilverpanelas.com
            </a>
          </p>
        </footer>
      </div>
    </div>
  )
}
