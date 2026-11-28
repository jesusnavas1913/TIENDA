import { Suspense } from "react"

import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
  ])

  return (
    <div className="sticky top-0 inset-x-0 z-50">
      {/* Top Ticker Strip - Max Ahorro Mayorista */}
      <div className="bg-gradient-to-r from-green-950 via-green-900 to-orange-700 text-white text-[11px] sm:text-xs py-1.5 px-4 border-b border-orange-500/40">
        <div className="content-container flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-300">
              <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse"></span>
              TODO PARA TU HOGAR O TU NEGOCIO
            </span>
            <span className="hidden sm:inline text-green-300">•</span>
            <span className="hidden sm:inline text-white/90 font-semibold">
              🛵 Domicilios: Juan Mina, Cuatro Bocas, Tubará y Playas
            </span>
          </div>
          <div className="flex items-center gap-4 text-white">
            <a
              href="https://wa.me/573207887306?text=Hola%20Max%20Ahorro%20Mayorista%2C%20quisiera%20hacer%20un%20pedido"
              target="_blank"
              rel="noreferrer"
              className="hover:text-amber-300 transition-colors font-bold flex items-center gap-1"
            >
              <span>📲 Domicilios:</span>
              <span className="text-amber-300 font-black">320 788 7306</span>
            </a>
          </div>
        </div>
      </div>

      <header className="relative h-18 mx-auto border-b duration-200 bg-white/95 backdrop-blur-md border-slate-200/80 shadow-sm">
        <nav className="content-container flex items-center justify-between w-full h-full">
          <div className="flex-1 basis-0 h-full flex items-center gap-x-5">
            <div className="h-full flex items-center">
              <SideMenu regions={regions} locales={locales} currentLocale={currentLocale} />
            </div>
            <div className="hidden medium:flex items-center gap-x-5 text-xs font-bold text-slate-700">
              <LocalizedClientLink href="/store" className="hover:text-emerald-700 transition-colors px-2 py-1 rounded-lg hover:bg-slate-100">
                🛒 Catálogo Completo
              </LocalizedClientLink>
              <a href="#catalogo-rapido" className="hover:text-emerald-700 transition-colors px-2 py-1 rounded-lg hover:bg-slate-100">
                🏪 Pasillos
              </a>
              <a href="#mapa-sedes-colombia" className="hover:text-emerald-700 transition-colors flex items-center gap-1.5 text-emerald-800 font-extrabold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                🏢 Sede Principal
              </a>
            </div>
          </div>

          <div className="flex items-center h-full">
            <LocalizedClientLink
              href="/"
              className="group flex items-center gap-2.5 py-1 px-2 rounded-xl transition-all"
              data-testid="nav-store-link"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 via-amber-500 to-green-700 flex items-center justify-center text-white text-xl shadow-md shadow-orange-600/25 group-hover:scale-105 transition-transform">
                🛒
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1 leading-none">
                  <span className="text-base sm:text-lg font-black tracking-tight text-orange-600">
                    MAX AHORRO
                  </span>
                  <span className="text-base sm:text-lg font-black tracking-tight text-green-800">
                    MAYORISTA
                  </span>
                </div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-green-700 mt-0.5">
                  ¡Tu aliado! • Por Mayor y al Detal
                </span>
              </div>
            </LocalizedClientLink>
          </div>

          <div className="flex items-center gap-x-3 sm:gap-x-4 h-full flex-1 basis-0 justify-end">
            <Search />
            <div className="hidden small:flex items-center gap-x-2 h-full">
              <LocalizedClientLink
                className="text-xs font-bold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 px-3 py-2 rounded-xl transition-all"
                href="/account"
                data-testid="nav-account-link"
              >
                👤 Mi Cuenta
              </LocalizedClientLink>
            </div>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="bg-emerald-600 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md hover:bg-emerald-700 transition-all flex items-center gap-2"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  🛒 Carrito (0)
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
