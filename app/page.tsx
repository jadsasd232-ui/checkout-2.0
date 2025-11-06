"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const kits = [
  { id: "leve2", name: "Leve 2", price: 59.99, description: "Kit básico com 2 peças" },
  { id: "leve4pague2a", name: "Leve 4, Pague 2A", price: 69.99, description: "Leve 4 peças e pague apenas 2" },
  { id: "leve4pague2b", name: "Leve 4, Pague 2B", price: 79.99, description: "Leve 4 peças e pague apenas 2" },
  { id: "leve6pague3", name: "Leve 6, Pague 3", price: 99.99, description: "Leve 6 peças e pague apenas 3" },
  { id: "leve8pague4a", name: "Leve 8, Pague 4A", price: 99.99, description: "Leve 8 peças e pague apenas 4" },
  { id: "leve8pague4b", name: "Leve 8, Pague 4B", price: 199.99, description: "Leve 8 peças e pague apenas 4" },
  { id: "kitlancamentos", name: "Kit Lançamentos", price: 119.99, description: "Novidades exclusivas" },
  { id: "leve10pague5", name: "Leve 10, Pague 5", price: 399.99, description: "Leve 10 peças e pague apenas 5" },
  { id: "leve10pague6", name: "Leve 10, Pague 6", price: 299.99, description: "Leve 10 peças e pague apenas 6" },
  { id: "leve11pague7", name: "Leve 11, Pague 7", price: 499.99, description: "Leve 11 peças e pague apenas 7" },
  { id: "leve12pague7", name: "Leve 12, Pague 7", price: 599.99, description: "Leve 12 peças e pague apenas 7" },
  { id: "leve14pague8", name: "Leve 14, Pague 8", price: 699.99, description: "Leve 14 peças e pague apenas 8" },
  { id: "leve15pague9", name: "Leve 15, Pague 9", price: 799.99, description: "Leve 15 peças e pague apenas 9" },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-red-600 text-white py-6 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2">Red Silver - Kits de Panelas</h1>
          <p className="text-lg md:text-xl font-semibold">Escolha seu kit e aproveite as ofertas especiais!</p>
        </div>
      </div>

      {/* Banner */}
      <div className="w-full flex justify-center bg-white">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-I7c97hqQcK5hLfMbn57w3djlQEvvRg.png"
          alt="Red Silver - Kit de Panelas"
          className="w-full md:max-w-4xl lg:max-w-5xl h-auto object-contain"
        />
      </div>

      {/* Kits Grid */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-extrabold text-center mb-8 text-gray-900">Escolha Seu Kit</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kits.map((kit) => (
            <Card key={kit.id} className="shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <h3 className="text-xl font-extrabold text-gray-900 mb-2">{kit.name}</h3>
                <p className="text-gray-600 font-semibold mb-4">{kit.description}</p>
                <div className="mb-4">
                  <span className="text-3xl font-extrabold text-green-600">R$ {kit.price.toFixed(2)}</span>
                </div>
                <Link href={`/checkout?kit=${kit.id}&valor=${kit.price}`}>
                  <Button className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 text-lg">
                    COMPRAR AGORA
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-gray-300 text-center bg-white">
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
