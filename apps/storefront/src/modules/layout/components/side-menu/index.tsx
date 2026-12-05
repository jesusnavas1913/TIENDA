"use client"

import { Popover, PopoverPanel, Transition } from "@headlessui/react"
import useToggleState from "@lib/hooks/use-toggle-state"
import { ArrowRightMini, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text, clx } from "@modules/common/components/ui"
import { Fragment } from "react"
import CountrySelect from "../country-select"
import LanguageSelect from "../language-select"
import { Locale } from "@lib/data/locales"


const SideMenuItems = {
  "🏠 Inicio Supermercado": "/",
  "🛒 Catálogo Mayor y Detal": "/store",
  "🥑 Frutas y Verduras": "/categories/frutas-y-verduras",
  "🌾 Despensa y Abarrotes": "/categories/despensa-y-abarrotes",
  "🥛 Lácteos y Huevos": "/categories/lacteos-y-huevos",
  "🥩 Carnes y Charcutería": "/categories/carnes-y-charcuteria",
  "🧃 Bebidas y Licores": "/categories/bebidas-y-licores",
  "🧼 Aseo y Hogar": "/categories/aseo-y-hogar",
  "🛍️ Mi Carrito y Pedido": "/cart",
}

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
}

const SideMenu = ({ regions, locales, currentLocale }: SideMenuProps) => {
  const countryToggleState = useToggleState()
  const languageToggleState = useToggleState()

  return (
    <div className="h-full">
      <div className="flex items-center h-full">
        <Popover className="h-full flex">
          {({ open, close }) => (
            <>
              <div className="relative flex h-full">
                <Popover.Button
                  data-testid="nav-menu-button"
                  aria-label="Abrir menú de pasillos"
                  className="relative h-full flex items-center gap-1.5 font-extrabold text-slate-800 hover:text-emerald-700 transition-all ease-out duration-200 focus:outline-none px-1.5 sm:px-2 py-2 rounded-lg hover:bg-slate-100"
                >
                  <span className="text-lg sm:text-base leading-none">☰</span>
                  <span className="hidden xsmall:inline sm:inline text-xs sm:text-sm">Pasillos</span>
                </Popover.Button>
              </div>

              {open && (
                <div
                  className="fixed inset-0 z-[55] bg-slate-950/60 backdrop-blur-sm pointer-events-auto"
                  onClick={close}
                  data-testid="side-menu-backdrop"
                />
              )}

              <Transition
                show={open}
                as={Fragment}
                enter="transition ease-out duration-200"
                enterFrom="-translate-x-full opacity-0"
                enterTo="translate-x-0 opacity-100"
                leave="transition ease-in duration-150"
                leaveFrom="translate-x-0 opacity-100"
                leaveTo="-translate-x-full opacity-0"
              >
                <PopoverPanel className="fixed inset-y-0 left-0 w-[86vw] max-w-xs sm:max-w-sm h-[100dvh] z-[60] text-sm text-white shadow-2xl">
                  <div
                    data-testid="nav-menu-popup"
                    className="flex flex-col h-full bg-green-950/95 backdrop-blur-xl justify-between p-4 sm:p-6 overflow-y-auto border-r border-orange-500/40"
                  >
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/15" id="xmark">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-base shadow">
                          🛒
                        </span>
                        <div className="leading-tight">
                          <div className="text-xs font-black text-orange-400">
                            MAX AHORRO <span className="text-white">MAYORISTA</span>
                          </div>
                          <div className="text-[10px] font-bold text-amber-300">
                            ¡Tu aliado! • Mayor y Detal
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid="close-menu-button"
                        onClick={close}
                        aria-label="Cerrar menú"
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                      >
                        <XMark />
                      </button>
                    </div>
                    <ul className="flex flex-col gap-1.5 items-stretch justify-start flex-1">
                      {Object.entries(SideMenuItems).map(([name, href]) => {
                        return (
                          <li key={name}>
                            <LocalizedClientLink
                              href={href}
                              className="flex items-center w-full text-base sm:text-lg font-bold leading-snug px-3.5 py-2.5 rounded-xl text-white/95 hover:bg-white/15 hover:text-amber-300 transition"
                              onClick={close}
                              data-testid={`${name.toLowerCase()}-link`}
                            >
                              {name}
                            </LocalizedClientLink>
                          </li>
                        )
                      })}
                    </ul>
                    <div className="flex flex-col gap-y-4 pt-4 mt-4 border-t border-white/15">
                      <a
                        href="https://wa.me/573207887306?text=Hola%20Max%20Ahorro%20Mayorista%2C%20quisiera%20hacer%20un%20pedido"
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-black text-center shadow transition"
                      >
                        🛵 Domicilios WhatsApp: 320 788 7306
                      </a>
                      {!!locales?.length && (
                        <div
                          className="flex justify-between"
                          onMouseEnter={languageToggleState.open}
                          onMouseLeave={languageToggleState.close}
                        >
                          <LanguageSelect
                            toggleState={languageToggleState}
                            locales={locales}
                            currentLocale={currentLocale}
                          />
                          <ArrowRightMini
                            className={clx(
                              "transition-transform duration-150",
                              languageToggleState.state ? "-rotate-90" : ""
                            )}
                          />
                        </div>
                      )}
                      <div
                        className="flex justify-between"
                        onMouseEnter={countryToggleState.open}
                        onMouseLeave={countryToggleState.close}
                      >
                        {regions && (
                          <CountrySelect
                            toggleState={countryToggleState}
                            regions={regions}
                          />
                        )}
                        <ArrowRightMini
                          className={clx(
                            "transition-transform duration-150",
                            countryToggleState.state ? "-rotate-90" : ""
                          )}
                        />
                      </div>
                      <Text className="flex justify-between text-[11px] text-white/70">
                        © {new Date().getFullYear()} Max Ahorro Mayorista — Mayor y Detal.
                      </Text>
                    </div>
                  </div>
                </PopoverPanel>
              </Transition>
            </>
          )}
        </Popover>
      </div>
    </div>
  )
}

export default SideMenu
