"use client"

import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useEffect, useState } from "react"

export const WHATSAPP_COLOMBIA_NUMBER = "573207887306"

const STORAGE_KEY = "max_ahorro_delivery_profile_v1"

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

export type DeliveryOrderNotes = {
  customerName: string
  phone: string
  city: string
  address: string
  reference: string
  gpsUrl?: string
  paymentMethod: string
  cashMode: "exacto" | "vuelto"
  cashAmount?: number
}

export function buildWhatsAppCartUrl(
  cart: HttpTypes.StoreCart,
  notes: DeliveryOrderNotes
) {
  const items = cart?.items || []
  const currency = cart?.currency_code || "cop"
  const subtotal = cart?.subtotal ?? 0
  const isCOP = currency.toLowerCase() === "cop"
  const freeShipping = subtotal >= (isCOP ? 100000 : 30)

  const lines: string[] = [
    "🇨🇴 *NUEVO PEDIDO - MAX AHORRO MAYORISTA*",
    "━━━━━━━━━━━━━━━━━━━━━━",
    `👤 *Cliente / Tienda:* ${notes.customerName}`,
    `📞 *Teléfono (llamar al llegar):* ${notes.phone}`,
    `📍 *Zona:* ${notes.city}`,
    `🏠 *Dirección:* ${notes.address}`,
    `🗺️ *Referencia:* ${notes.reference}`,
  ]

  if (notes.gpsUrl) {
    lines.push(`📌 *Ubicación GPS (Maps):* ${notes.gpsUrl}`)
  }

  lines.push("━━━━━━━━━━━━━━━━━━━━━━")
  lines.push(`💳 *Forma de Pago:* ${notes.paymentMethod}`)

  if (notes.paymentMethod === "Efectivo Contraentrega") {
    if (notes.cashMode === "exacto") {
      lines.push("💵 *Efectivo:* Paga exacto / completo (no necesita vuelto)")
    } else if (notes.cashAmount && notes.cashAmount > 0) {
      const vuelto = Math.max(0, notes.cashAmount - subtotal)
      lines.push(
        `💵 *Paga con:* ${convertToLocale({
          amount: notes.cashAmount,
          currency_code: currency,
        })}`
      )
      lines.push(
        `🔄 *Llevar vuelto:* ${convertToLocale({
          amount: vuelto,
          currency_code: currency,
        })}`
      )
    }
  } else {
    lines.push("📲 _Enviaré comprobante de transferencia a este WhatsApp._")
  }

  lines.push("━━━━━━━━━━━━━━━━━━━━━━")
  lines.push("🛒 *DETALLE DE PRODUCTOS:*")

  items.forEach((item, idx) => {
    const isMayor =
      item.variant?.title?.toLowerCase().includes("mayor") ||
      item.variant?.sku?.toUpperCase().startsWith("MAYOR")
    const modeTag = isMayor ? "📦 [MAYORISTA TIENDAS]" : "🛍️ [DETAL PERSONAS]"
    const skuOrBarcode =
      item.variant?.barcode || item.variant?.sku || "EAN-770"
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
      })}*\n   Ref/Código: \`${skuOrBarcode}\``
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
  lines.push("━━━━━━━━━━━━━━━━━━━━━━")
  lines.push("✅ _Hola, envío mi pedido completo para confirmar despacho._")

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
  const [customerName, setCustomerName] = useState("")
  const [phone, setPhone] = useState("")
  const [city, setCity] = useState("Juan Mina")
  const [address, setAddress] = useState("")
  const [reference, setReference] = useState("")
  const [gpsUrl, setGpsUrl] = useState<string>("")
  const [gpsStatus, setGpsStatus] = useState<string>("")
  const [gpsLoading, setGpsLoading] = useState(false)

  const [paymentMethod, setPaymentMethod] = useState("Efectivo Contraentrega")
  const [cashMode, setCashMode] = useState<"exacto" | "vuelto">("exacto")
  const [cashAmountStr, setCashAmountStr] = useState("")
  const [formError, setFormError] = useState<string | null>(null)

  // Restore saved customer delivery info (so repeat clients don't retype)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) return
      const parsed = JSON.parse(saved)
      if (parsed.customerName) setCustomerName(parsed.customerName)
      if (parsed.phone) setPhone(parsed.phone)
      if (parsed.city) setCity(parsed.city)
      if (parsed.address) setAddress(parsed.address)
      if (parsed.reference) setReference(parsed.reference)
    } catch {
      // ignore storage errors
    }
  }, [])

  if (!cart?.items?.length) return null

  const subtotal = cart?.subtotal ?? 0
  const currency = cart?.currency_code || "cop"
  const cashAmountNum = Number(cashAmountStr.replace(/[^0-9]/g, "")) || 0
  const calculatedVuelto =
    cashMode === "vuelto" && cashAmountNum > subtotal
      ? cashAmountNum - subtotal
      : 0

  const handleCaptureGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("Tu navegador no permite GPS; escribe tu dirección y referencia.")
      return
    }
    setGpsLoading(true)
    setGpsStatus("Obteniendo tu ubicación actual...")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6)
        const lng = pos.coords.longitude.toFixed(6)
        const url = `https://maps.google.com/?q=${lat},${lng}`
        setGpsUrl(url)
        setGpsStatus("✅ ¡Ubicación GPS capturada! Se enviará enlace de Google Maps.")
        setGpsLoading(false)
      },
      () => {
        setGpsStatus(
          "⚠️ No se pudo obtener el GPS (permiso denegado). Puedes enviarla manual en WhatsApp o usar Dirección + Referencia."
        )
        setGpsLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const validateAndBuildNotes = (): DeliveryOrderNotes | null => {
    if (!customerName.trim()) {
      setFormError("Por favor escribe tu nombre o el nombre de tu tienda.")
      return null
    }
    const cleanPhone = phone.replace(/[^0-9]/g, "")
    if (cleanPhone.length < 7) {
      setFormError("Escribe un número de celular válido para llamarte al llegar.")
      return null
    }
    if (!address.trim() && !gpsUrl) {
      setFormError("Escribe tu dirección o captura tu ubicación GPS en tiempo real.")
      return null
    }
    if (!reference.trim()) {
      setFormError(
        "Agrega un punto de referencia (ej: frente a la iglesia, casa verde, tienda la esquina) para ubicarte fácil."
      )
      return null
    }
    if (
      paymentMethod === "Efectivo Contraentrega" &&
      cashMode === "vuelto" &&
      cashAmountNum <= subtotal
    ) {
      setFormError(
        `Si necesitas vuelto, ingresa un billete mayor a ${convertToLocale({
          amount: subtotal,
          currency_code: currency,
        })} o marca "Pago exacto".`
      )
      return null
    }

    setFormError(null)
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          city,
          address: address.trim(),
          reference: reference.trim(),
        })
      )
    } catch {
      // ignore storage errors
    }

    return {
      customerName: customerName.trim(),
      phone: phone.trim(),
      city,
      address: address.trim() || "Ver ubicación GPS adjunta",
      reference: reference.trim(),
      gpsUrl: gpsUrl || undefined,
      paymentMethod,
      cashMode,
      cashAmount: cashMode === "vuelto" ? cashAmountNum : undefined,
    }
  }

  const handleSendDirect = () => {
    const notes = validateAndBuildNotes()
    if (!notes) return
    const url = buildWhatsAppCartUrl(cart, notes)
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handlePrintCartInvoice = () => {
    const win = window.open("", "_blank", "width=850,height=700")
    if (!win) return
    const items = cart?.items || []
    const rows = items
      .map((item, idx) => {
        const isMayor =
          item.variant?.title?.toLowerCase().includes("mayor") ||
          item.variant?.sku?.toUpperCase().startsWith("MAYOR")
        const modeTag = isMayor ? "MAYORISTA TIENDAS" : "DETAL PERSONAS"
        const bc = item.variant?.barcode || item.variant?.sku || "770"
        const unitPrice = item.unit_price || 0
        const lineTotal = unitPrice * item.quantity
        return `
          <tr>
            <td>${idx + 1}</td>
            <td style="font-family:monospace;font-weight:bold;">${bc}</td>
            <td><strong>${item.title}</strong><br/><small>${modeTag}</small></td>
            <td style="text-align:center;font-weight:bold;">${item.quantity}</td>
            <td style="text-align:right;">${convertToLocale({ amount: unitPrice, currency_code: currency })}</td>
            <td style="text-align:right;font-weight:bold;">${convertToLocale({ amount: lineTotal, currency_code: currency })}</td>
          </tr>`
      })
      .join("")

    const paymentInfo =
      paymentMethod === "Efectivo Contraentrega"
        ? cashMode === "exacto"
          ? "Efectivo (Pago exacto)"
          : `Efectivo (Paga con ${convertToLocale({
              amount: cashAmountNum,
              currency_code: currency,
            })} — Vuelto: ${convertToLocale({
              amount: calculatedVuelto,
              currency_code: currency,
            })})`
        : paymentMethod

    win.document.write(`
      <html>
        <head>
          <title>Remisión de Pedido - Max Ahorro Mayorista</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 28px; color: #0f172a; }
            .top { display: flex; justify-content: space-between; border-bottom: 3px solid #14532d; padding-bottom: 14px; margin-bottom: 18px; }
            table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 12px; }
            th { background: #14532d; color: white; padding: 10px; text-align: left; }
            td { padding: 9px; border-bottom: 1px solid #cbd5e1; }
            .total-box { margin-top: 20px; text-align: right; font-size: 18px; font-weight: 900; color: #14532d; }
            .btn { background: #f97316; color: white; border: none; padding: 10px 18px; border-radius: 8px; font-weight: bold; cursor: pointer; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="top">
            <div>
              <h2 style="margin:0;color:#14532d;">🛒 MAX AHORRO MAYORISTA — ¡TU ALIADO!</h2>
              <div style="font-size:12px;color:#475569;">Domicilios WhatsApp: 320 788 7306 • Fecha: ${new Date().toLocaleString("es-CO")}</div>
              <div style="font-size:12px;margin-top:6px;">
                <strong>Cliente:</strong> ${customerName || "Sin nombre"} |
                <strong>Tel:</strong> ${phone || "Sin teléfono"} |
                <strong>Zona:</strong> ${city}
              </div>
              <div style="font-size:12px;margin-top:3px;">
                <strong>Dirección:</strong> ${address || "Por confirmar"} |
                <strong>Referencia:</strong> ${reference || "Ninguna"}
              </div>
              <div style="font-size:12px;margin-top:3px;">
                <strong>Forma de Pago:</strong> ${paymentInfo}
              </div>
            </div>
            <button class="btn no-print" onclick="window.print()">🖨️ Imprimir / PDF</button>
          </div>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Código 770</th>
                <th>Producto / Modalidad</th>
                <th style="text-align:center;">Cant.</th>
                <th style="text-align:right;">Vr. Unitario</th>
                <th style="text-align:right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <div class="total-box">
            TOTAL PRODUCTOS: ${convertToLocale({ amount: subtotal, currency_code: currency })}
          </div>
        </body>
      </html>
    `)
    win.document.close()
  }

  // In mini dropdown: always guide the user to /cart so they enter full delivery details
  if (compact) {
    return (
      <LocalizedClientLink
        href="/cart"
        className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all"
      >
        <span>🛵</span>
        <span>Ingresar Dirección y Pedir por WhatsApp</span>
      </LocalizedClientLink>
    )
  }

  return (
    <div className="w-full rounded-2xl border-2 border-orange-400/70 bg-orange-50/40 p-4 space-y-3">
      <div className="flex items-center gap-2 pb-2 border-b border-orange-200/70">
        <span className="text-2xl">🛵</span>
        <div>
          <h4 className="text-sm font-black text-slate-900">
            Datos para Domicilio (Sin Cuenta ni Registro)
          </h4>
          <p className="text-[11px] text-slate-600">
            Completa dónde entregamos y cómo pagas • Envío directo al 320 788 7306
          </p>
        </div>
      </div>

      {/* FORMULARIO COMPLETO DE ENTREGA */}
      <div className="space-y-2.5 text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            1. Tu Nombre o Nombre de tu Tienda *
          </label>
          <input
            type="text"
            placeholder="Ej: María Pérez / Tienda La Esquina"
            value={customerName}
            onChange={(e) => {
              setCustomerName(e.target.value)
              if (formError) setFormError(null)
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              2. Celular para llamar al llegar *
            </label>
            <input
              type="tel"
              inputMode="tel"
              placeholder="Ej: 300 123 4567"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                if (formError) setFormError(null)
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              3. Zona de Cobertura *
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              {ZONAS_COBERTURA.map((z) => (
                <option key={z} value={z}>
                  📍 {z}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">
            4. Dirección exacta *
          </label>
          <input
            type="text"
            placeholder="Ej: Calle 5 # 10-20, Barrio Centro..."
            value={address}
            onChange={(e) => {
              setAddress(e.target.value)
              if (formError) setFormError(null)
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">
            5. Punto de referencia (cómo ubicarte fácil) *
          </label>
          <input
            type="text"
            placeholder="Ej: Frente a la iglesia, casa verde de reja blanca, al lado del parque..."
            value={reference}
            onChange={(e) => {
              setReference(e.target.value)
              if (formError) setFormError(null)
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        {/* UBICACIÓN GPS EN TIEMPO REAL */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-emerald-950 text-[11px]">
              📌 Ubicación en tiempo real (Google Maps)
            </span>
            {gpsUrl && (
              <button
                type="button"
                onClick={() => {
                  setGpsUrl("")
                  setGpsStatus("")
                }}
                className="text-[10px] font-bold text-rose-600 underline"
              >
                Quitar GPS
              </button>
            )}
          </div>
          <button
            type="button"
            disabled={gpsLoading}
            onClick={handleCaptureGps}
            className={`w-full py-2 px-3 rounded-lg font-extrabold text-xs flex items-center justify-center gap-1.5 transition ${
              gpsUrl
                ? "bg-emerald-700 text-white"
                : "bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-400"
            }`}
          >
            <span>{gpsLoading ? "⏳" : gpsUrl ? "✅" : "📍"}</span>
            <span>
              {gpsLoading
                ? "Buscando tu ubicación..."
                : gpsUrl
                ? "Ubicación GPS lista (clic para actualizar)"
                : "Compartir mi Ubicación GPS en Tiempo Real"}
            </span>
          </button>
          {gpsStatus && (
            <p className="text-[10px] font-semibold text-emerald-900 leading-snug">
              {gpsStatus}
            </p>
          )}
        </div>

        {/* FORMA DE PAGO Y VUELTO */}
        <div className="pt-1 border-t border-orange-200/70 space-y-2">
          <label className="block font-bold text-slate-700">
            6. ¿Cómo vas a pagar? *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {[
              { id: "Efectivo Contraentrega", label: "💵 Efectivo" },
              { id: "Nequi / Daviplata", label: "📱 Nequi / Daviplata" },
              { id: "Transferencia Bancolombia", label: "🏦 Bancolombia" },
            ].map((pm) => (
              <button
                key={pm.id}
                type="button"
                onClick={() => {
                  setPaymentMethod(pm.id)
                  if (formError) setFormError(null)
                }}
                className={`py-2 px-2 rounded-lg text-[11px] font-extrabold border transition ${
                  paymentMethod === pm.id
                    ? "bg-green-800 text-white border-green-800 shadow-sm"
                    : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                }`}
              >
                {pm.label}
              </button>
            ))}
          </div>

          {paymentMethod === "Efectivo Contraentrega" ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-2.5 space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCashMode("exacto")
                    setCashAmountStr("")
                    if (formError) setFormError(null)
                  }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold border transition ${
                    cashMode === "exacto"
                      ? "bg-emerald-700 text-white border-emerald-700"
                      : "bg-white text-slate-700 border-slate-300"
                  }`}
                >
                  ✅ Pago exacto / completo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCashMode("vuelto")
                    if (formError) setFormError(null)
                  }}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold border transition ${
                    cashMode === "vuelto"
                      ? "bg-orange-500 text-white border-orange-500"
                      : "bg-white text-slate-700 border-slate-300"
                  }`}
                >
                  💵 Necesito vuelto
                </button>
              </div>

              {cashMode === "vuelto" && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-amber-950">
                    ¿Con qué billete o monto pagas? (Total:{" "}
                    {convertToLocale({ amount: subtotal, currency_code: currency })})
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[20000, 50000, 100000].map((bill) => (
                      <button
                        key={bill}
                        type="button"
                        onClick={() => {
                          setCashAmountStr(String(bill))
                          if (formError) setFormError(null)
                        }}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold border ${
                          cashAmountNum === bill
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-white text-slate-800 border-slate-300 hover:bg-amber-100"
                        }`}
                      >
                        $ {bill.toLocaleString("es-CO")}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="O escribe el monto con el que pagas (ej: 50000)"
                    value={cashAmountStr}
                    onChange={(e) => {
                      setCashAmountStr(e.target.value.replace(/[^0-9]/g, ""))
                      if (formError) setFormError(null)
                    }}
                    className="w-full rounded-lg border border-amber-400 bg-white px-3 py-1.5 font-mono font-bold text-slate-900"
                  />
                  {calculatedVuelto > 0 && (
                    <div className="text-[11px] font-black text-emerald-800 bg-emerald-100/80 px-2.5 py-1.5 rounded-lg">
                      🔄 El domiciliario te llevará vuelto de:{" "}
                      {convertToLocale({
                        amount: calculatedVuelto,
                        currency_code: currency,
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-2.5 text-[11px] font-semibold text-blue-950">
              📲 Al enviar tu pedido por WhatsApp, te confirmamos el número de cuenta para que nos envíes el comprobante de {paymentMethod}.
            </div>
          )}
        </div>
      </div>

      {/* MENSAJE DE VALIDACIÓN SI FALTA ALGÚN DATO */}
      {formError && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800">
          ⚠️ {formError}
        </div>
      )}

      <div className="flex flex-col gap-2 pt-1">
        <button
          type="button"
          onClick={handleSendDirect}
          className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
        >
          <span>💬</span>
          <span>Enviar Pedido Completo al WhatsApp</span>
        </button>
        <button
          type="button"
          onClick={handlePrintCartInvoice}
          className="w-full py-2 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <span>🧾</span>
          <span>Imprimir Remisión / Pedido (PDF)</span>
        </button>
      </div>
    </div>
  )
}
