import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getCategoryByHandle } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import QuickSupermarketCatalog from "@modules/home/components/quick-catalog"

export const dynamic = "force-dynamic"

type Props = {
  params: Promise<{ category: string[]; countryCode: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  try {
    const productCategory = await getCategoryByHandle(params.category)
    const title = (productCategory?.name || "Pasillo") + " | Max Ahorro Mayorista"
    return {
      title,
      description:
        productCategory?.description ??
        `Compra ${productCategory?.name || "productos"} al detal y al por mayor en Pesos Colombianos (COP).`,
    }
  } catch {
    return { title: "Pasillo | Max Ahorro Mayorista" }
  }
}

export default async function CategoryPage(props: Props) {
  const params = await props.params
  const productCategory = await getCategoryByHandle(params.category)

  if (!productCategory) {
    notFound()
  }

  const region =
    (await getRegion(params.countryCode)) || (await getRegion("co"))

  const {
    response: { products },
  } = region
    ? await listProducts({
        regionId: region.id,
        queryParams: {
          limit: 100,
          fields: "*variants.calculated_price,*categories,+metadata",
        },
      })
    : { response: { products: [] } }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-gradient-to-r from-green-950 via-green-900 to-green-800 text-white py-8 border-b-4 border-orange-500">
        <div className="content-container">
          <span className="text-amber-300 text-xs font-bold uppercase tracking-widest">
            Max Ahorro Mayorista • Detal Personas y Mayorista Tiendas
          </span>
          <h1
            className="text-3xl sm:text-4xl font-extrabold mt-1"
            data-testid="category-page-title"
          >
            {productCategory.name}
          </h1>
          <p className="text-green-100 text-sm mt-1 max-w-xl">
            {productCategory.description ||
              "Todo para tu hogar o tu negocio con precios bajos siempre. Agrega directo a tu carrito y pide por WhatsApp."}
          </p>
        </div>
      </div>
      <QuickSupermarketCatalog
        products={products || []}
        initialCategory={productCategory.name}
      />
    </div>
  )
}
