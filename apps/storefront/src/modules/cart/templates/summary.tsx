"use client"

import { Heading } from "@modules/common/components/ui"

import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import WhatsAppCartButton from "@modules/cart/components/whatsapp-cart-button"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart
}

const Summary = ({ cart }: SummaryProps) => {
  return (
    <div className="flex flex-col gap-y-4">
      <Heading level="h2" className="text-xl sm:text-[1.75rem] font-black leading-tight sm:leading-[2.25rem] text-slate-900">
        Resumen del Pedido
      </Heading>
      <Divider />
      <CartTotals totals={cart} />
      <WhatsAppCartButton cart={cart} />
    </div>
  )
}

export default Summary
