import { Heading } from "@modules/common/components/ui"
import { cookies as nextCookies } from "next/headers"

import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OnboardingCta from "@modules/order/components/onboarding-cta"
import OrderDetails from "@modules/order/components/order-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import { HttpTypes } from "@medusajs/types"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

export default async function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  return (
    <div className="py-6 min-h-[calc(100vh-64px)]">
      <div className="content-container flex flex-col justify-center items-center gap-y-10 max-w-4xl h-full w-full">
        <div
          className="flex flex-col gap-4 max-w-4xl h-full bg-white w-full py-10 px-6 rounded-2xl border border-emerald-200 shadow-sm"
          data-testid="order-complete-container"
        >
          <Heading
            level="h1"
            className="flex flex-col gap-y-2 text-emerald-950 font-black text-3xl mb-4"
          >
            <span>🎉 ¡Muchas gracias por tu compra en Max Ahorro Mayorista!</span>
            <span className="text-xl font-bold text-emerald-700">
              Tu pedido Mayorista / Al Detal ha sido registrado con éxito.
            </span>
          </Heading>
          <OrderDetails order={order} />
          <Heading level="h2" className="flex flex-row text-2xl font-black text-gray-900 mt-4">
            🧾 Resumen del Pedido ($ COP)
          </Heading>
          <Items order={order} />
          <CartTotals totals={order} />
          <ShippingDetails order={order} />
          <PaymentDetails order={order} />
          <Help />
        </div>
      </div>
    </div>
  )
}
