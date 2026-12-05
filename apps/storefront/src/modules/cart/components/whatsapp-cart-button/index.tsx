"use client"

import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useState } from "react"

export const WHATSAPP_COLOMBIA_NUMBER = "573207887306"

const STORAGE_KEY = "max_ahorro_delivery_fast_v1"

const ZONAS_COBERTURA = [
  "Juan Mina",
  "Cuatro Bocas",
  "Guaimaral - Paluato",
  "Tubará - Bajo La Habana",
  "Playa Tubará",
  "Playa Mendoza - Palmarito",
  "Caño Dulce - Puerto Caimán",
  "Otra Zona",
]

type PaymentChoice = "exacto" | "vuelto" | "transferencia"

export type FastDeliveryNotes = {
  customerName: string
  city: string
  addressRef: string
  gpsUrl?: string
  paymentChoice: PaymentChoice
  cashAmount?: number
}

function loadSavedProfile(): {
  customerName: string
  city: string
  addressRef: string
} {
  if (typeof window === "undefined") {
    return { customerName: "", city: "Juan Mina", addressRef: "" }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { customerName: "", city: "Juan Mina", addressRef: "" }
    const parsed = JSON.parse(raw)
    return {
      customerName: typeof parsed.customerName === "string" ? parsed.customerName : "",
      city: typeof parsed.city === "string" ? parsed.city : "Juan Mina",
      addressRef: typeof parsed.addressRef === "string" ? parsed.addressRef : "",
    }
  } catch {
    return { customerName: "", city: "Juan Mina", addressRef: "" }
  }
}

export function buildWhatsAppCartUrl(
  cart: HttpTypes.StoreCart,
  notes: FastDeliveryNotes
) {
  const items = cart?.items || []
  const currency = cart?.currency_code || "cop"
  const subtotal = cart?.subtotal ?? 0
  const isCOP = currency.toLowerCase() === "cop"
  const freeShipping = subtotal >= (isCOP ? 100000 : 30)

  const lines: string[] = [
    "🇨🇴 *NUEVO PEDIDO - MAX AHORRO MAYORISTA*",
    "━━━━━━━━━━━━━━━━━━━━━━",
    `👤 *Cliente:* ${notes.customerName}`,
    `📍 *Zona:* ${notes.city}`,
  ]

  if (notes.addressRef) {
    lines.push(`🏠 *Dirección / Referencia:* ${notes.addressRef}`)
  }
  if (notes.gpsUrl) {
    lines.push(`📌 *Ubicación GPS (Maps):* ${notes.gpsUrl}`)
  }

  lines.push("━━━━━━━━━━━━━━━━━━━━━━")

  if (notes.paymentChoice === "exacto") {
    lines.push("💵 *Pago:* Efectivo exacto (no necesita vuelto)")
  } else if (notes.paymentChoice === "vuelto") {
    const bill = notes.cashAmount || 0
    const vuelto = Math.max(0, bill - subtotal)
    lines.push(
      `💵 *Pago:* Efectivo con ${convertToLocale({
        amount: bill,
        currency_code: currency,
      })} (🔄 Llevar vuelto: ${convertToLocale({
        amount: vuelto,
        currency_code: currency,
      })})`
    )
  } else {
    lines.push("📱 *Pago:* Transferencia (Nequi / Daviplata / Bancolombia)")
  }

  lines.push("━━━━━━━━━━━━━━━━━━━━━━")
  lines.push("🛒 *PRODUCTOS:*")

  items.forEach((item, idx) => {
    const isMayor =
      item.variant?.title?.toLowerCase().includes("mayor") ||
      item.variant?.sku?.toUpperCase().startsWith("MAYOR")
    const modeTag = isMayor ? "📦 [MAYORISTA TIENDAS]" : "🛍️ [DETAL PERSONAS]"
    const unitPrice = item.unit_price || 0
    const lineTotal = unitPrice * item.quantity

    lines.push(
      `${idx + 1}. *${item.title}*\n   ${modeTag} • Cant: *${
        item.quantity
      }* x ${convertToLocale({
        amount: unitPrice,
        currency_code: currency,
      })} = *${convertToLocale({
        amount: lineTotal,
        currency_code: currency,
      })}*`
    )
  })

  lines.push("━━━━━━━━━━━━━━━━━━━━━━")
  lines.push(
    `🚚 *Domicilio:* ${
      freeShipping ? "¡GRATIS! 🎉" : "A coordinar según zona"
    }`
  )
  lines.push(
    `💰 *TOTAL PRODUCTOS: ${convertToLocale({
      amount: subtotal,
      currency_code: currency,
    })}*`
  )

  const text = encodeURIComponent(lines.join("\n"))
  return `https://wa.me/${WHATSAPP_COLOMBIA_NUMBER}?text=${text}`
}

export default function WhatsAppCartButton({
  cart,
  compact = false,
}: {
  cart: HttpTypes.StoreCart
  compact?: boolean
}) {
  const [customerName, setCustomerName] = useState(
    () => loadSavedProfile().customerName
  )
  const [city, setCity] = useState(() => loadSavedProfile().city)
  const [addressRef, setAddressRef] = useState(
    () => loadSavedProfile().addressRef
  )
  const [gpsCoords, setGpsCoords] = useState<{
    lat: number
    lng: number
    accuracy: number
  } | null>(null)
  const [gpsUrl, setGpsUrl] = useState<string>("")
  const [gpsStatus, setGpsStatus] = useState<string>("")
  const [gpsLoading, setGpsLoading] = useState(false)

  const [paymentChoice, setPaymentChoice] = useState<PaymentChoice>("exacto")
  const [cashAmountStr, setCashAmountStr] = useState("")
  const [formError, setFormError] = useState<string | null>(null)

  if (!cart?.items?.length) return null

  const subtotal = cart?.subtotal ?? 0
  const currency = cart?.currency_code || "cop"
  const cashAmountNum = Number(cashAmountStr.replace(/[^0-9]/g, "")) || 0
  const calculatedVuelto =
    paymentChoice === "vuelto" && cashAmountNum > subtotal
      ? cashAmountNum - subtotal
      : 0

  const applyGpsPosition = (pos: GeolocationPosition) => {
    const lat = Number(pos.coords.latitude.toFixed(6))
    const lng = Number(pos.coords.longitude.toFixed(6))
    const accuracy = Math.round(pos.coords.accuracy || 0)
    // Enlace universal de Google Maps (abre app en Android/iPhone con pin y botón "Cómo llegar")
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    setGpsCoords({ lat, lng, accuracy })
    setGpsUrl(mapsUrl)
    setGpsStatus(
      accuracy > 0
        ? `✅ Ubicación exacta lista (~${accuracy}m de precisión). Se enviará enlace directo a Google Maps.`
        : "✅ Ubicación exacta lista. Se enviará enlace directo a Google Maps."
    )
    setFormError(null)
    setGpsLoading(false)
  }

  const handleCaptureGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus(
        "Tu navegador no tiene GPS disponible. Escribe tu dirección/referencia o envía tu pin en el chat de WhatsApp."
      )
      return
    }
    if (
      typeof window !== "undefined" &&
      !window.isSecureContext &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    ) {
      setGpsStatus(
        "⚠️ En conexiones sin HTTPS el celular bloquea el GPS del navegador. Al abrir WhatsApp toca 📎 → Ubicación → Ubicación en tiempo real."
      )
      return
    }

    setGpsLoading(true)
    setGpsStatus("📡 Capturando tu ubicación GPS exacta...")

    // Intento 1: Alta precisión (satélite GPS del celular)
    navigator.geolocation.getCurrentPosition(
      applyGpsPosition,
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus(
            "⚠️ Permiso de ubicación bloqueado. Actívalo en el candado del navegador o envía tu ubicación en tiempo real directo en el chat de WhatsApp."
          )
          setGpsLoading(false)
          return
        }
        // Intento 2: Respaldo por red/antenas (muy útil dentro de casas o locales)
        setGpsStatus("📡 Ajustando señal por red móvil/Wi-Fi...")
        navigator.geolocation.getCurrentPosition(
          applyGpsPosition,
          () => {
            setGpsStatus(
              "⚠️ No logramos señal GPS aquí adentro. Escribe tu dirección/referencia o adjunta tu ubicación en WhatsApp."
            )
            setGpsLoading(false)
          },
          { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 }
        )
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    )
  }

  const handleSendDirect = () => {
    if (!customerName.trim()) {
      setFormError("Escribe tu nombre o tienda para saber a quién entregamos.")
      return
    }
    if (!addressRef.trim() && !gpsUrl) {
      setFormError("Escribe tu dirección/referencia corta o toca el botón de Ubicación GPS.")
      return
    }
    if (paymentChoice === "vuelto" && cashAmountNum <= subtotal) {
      setFormError(
        `Elige un billete mayor a ${convertToLocale({
          amount: subtotal,
          currency_code: currency,
        })} o toca "Efectivo exacto".`
      )
      return
    }

    setFormError(null)
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          customerName: customerName.trim(),
          city,
          addressRef: addressRef.trim(),
        })
      )
    } catch {
      // ignore storage errors
    }

    const url = buildWhatsAppCartUrl(cart, {
      customerName: customerName.trim(),
      city,
      addressRef: addressRef.trim(),
      gpsUrl: gpsUrl || undefined,
      paymentChoice,
      cashAmount: paymentChoice === "vuelto" ? cashAmountNum : undefined,
    })
    window.open(url, "_blank", "noopener,noreferrer")
  }

  // Mini dropdown: direct to /cart for the 10-second delivery box
  if (compact) {
    return (
      <LocalizedClientLink
        href="/cart"
        className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all"
      >
        <span>🛵</span>
        <span>Finalizar Pedido por WhatsApp</span>
      </LocalizedClientLink>
    )
  }

  return (
    <div className="w-full rounded-2xl border-2 border-orange-400/70 bg-orange-50/40 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-xl">⚡</span>
        <div>
          <h4 className="text-sm font-black text-slate-900">
            Pedido Rápido por WhatsApp (10 seg)
          </h4>
          <p className="text-[11px] text-slate-600">
            Sin cuenta • Tu celular llega automático por WhatsApp
          </p>
        </div>
      </div>

      <div className="space-y-2.5 text-xs">
        {/* 1. NOMBRE + ZONA EN UNA FILA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Tu nombre o tienda *"
            value={customerName}
            onChange={(e) => {
              setCustomerName(e.target.value)
              if (formError) setFormError(null)
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <select
            aria-label="Zona de cobertura"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-400"
          >
            {ZONAS_COBERTURA.map((z) => (
              <option key={z} value={z}>
                📍 {z}
              </option>
            ))}
          </select>
        </div>

        {/* 2. DIRECCIÓN / REFERENCIA + BOTÓN GPS RÁPIDO */}
        <div className="space-y-1.5">
          <input
            type="text"
            placeholder="Dirección o referencia (ej: frente a la iglesia, casa verde) *"
            value={addressRef}
            onChange={(e) => {
              setAddressRef(e.target.value)
              if (formError) setFormError(null)
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <button
            type="button"
            disabled={gpsLoading}
            onClick={handleCaptureGps}
            className={`w-full py-2 px-3 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 transition ${
              gpsUrl
                ? "bg-emerald-700 text-white"
                : "bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-400"
            }`}
          >
            <span>{gpsLoading ? "⏳" : gpsUrl ? "✅" : "📍"}</span>
            <span>
              {gpsLoading
                ? "Buscando ubicación..."
                : gpsUrl
                ? "Ubicación GPS lista (clic para actualizar)"
                : "O toca aquí para enviar tu Ubicación GPS"}
            </span>
          </button>
          {gpsStatus && (
            <p className="text-[10px] font-semibold text-emerald-900 px-1 leading-snug">
              {gpsStatus}
            </p>
          )}
          {gpsCoords && gpsUrl && (
            <div className="rounded-xl overflow-hidden border border-emerald-300 bg-white space-y-1.5 p-2">
              <div className="h-28 w-full rounded-lg overflow-hidden bg-slate-100">
                <iframe
                  title="Vista previa de tu ubicación GPS"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${gpsCoords.lng - 0.004}%2C${gpsCoords.lat - 0.003}%2C${gpsCoords.lng + 0.004}%2C${gpsCoords.lat + 0.003}&layer=mapnik&marker=${gpsCoords.lat}%2C${gpsCoords.lng}`}
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-[10px]">
                <a
                  href={gpsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-extrabold text-emerald-700 underline"
                >
                  🗺️ Ver mi punto en Google Maps
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setGpsCoords(null)
                    setGpsUrl("")
                    setGpsStatus("")
                  }}
                  className="font-bold text-rose-600 underline"
                >
                  Quitar GPS
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3. PAGO EN 1 TOQUE */}
        <div className="space-y-2 pt-1">
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPaymentChoice("exacto")
                setCashAmountStr("")
                if (formError) setFormError(null)
              }}
              className={`py-2 px-1.5 rounded-xl text-[11px] font-extrabold border transition ${
                paymentChoice === "exacto"
                  ? "bg-green-800 text-white border-green-800 shadow-sm"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
              }`}
            >
              💵 Exacto
            </button>
            <button
              type="button"
              onClick={() => {
                setPaymentChoice("vuelto")
                if (formError) setFormError(null)
              }}
              className={`py-2 px-1.5 rounded-xl text-[11px] font-extrabold border transition ${
                paymentChoice === "vuelto"
                  ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
              }`}
            >
              🔄 Con vuelto
            </button>
            <button
              type="button"
              onClick={() => {
                setPaymentChoice("transferencia")
                setCashAmountStr("")
                if (formError) setFormError(null)
              }}
              className={`py-2 px-1.5 rounded-xl text-[11px] font-extrabold border transition ${
                paymentChoice === "transferencia"
                  ? "bg-blue-700 text-white border-blue-700 shadow-sm"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
              }`}
            >
              📱 Transferencia
            </button>
          </div>

          {paymentChoice === "vuelto" && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-amber-950">
                  ¿Con cuánto pagas?
                </span>
                <div className="flex items-center gap-1">
                  {[20000, 50000, 100000].map((bill) => (
                    <button
                      key={bill}
                      type="button"
                      onClick={() => {
                        setCashAmountStr(String(bill))
                        if (formError) setFormError(null)
                      }}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${
                        cashAmountNum === bill
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white text-slate-800 border-slate-300"
                      }`}
                    >
                      ${bill / 1000}k
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Ej: 50000"
                value={cashAmountStr}
                onChange={(e) => {
                  setCashAmountStr(e.target.value.replace(/[^0-9]/g, ""))
                  if (formError) setFormError(null)
                }}
                className="w-full rounded-lg border border-amber-400 bg-white px-3 py-1.5 font-mono font-bold text-slate-900"
              />
              {calculatedVuelto > 0 && (
                <div className="text-[11px] font-black text-emerald-800">
                  🔄 Te llevamos vuelto de:{" "}
                  {convertToLocale({
                    amount: calculatedVuelto,
                    currency_code: currency,
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {formError && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800">
          ⚠️ {formError}
        </div>
      )}

      <button
        type="button"
        onClick={handleSendDirect}
        className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
      >
        <span>💬</span>
        <span>Enviar Pedido al WhatsApp</span>
      </button>
    </div>
  )
}
