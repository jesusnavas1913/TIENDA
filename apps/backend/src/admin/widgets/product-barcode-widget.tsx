import { defineWidgetConfig } from "@medusajs/admin-sdk"
import {
  Badge,
  Button,
  Container,
  Heading,
  Input,
  Text,
  toast,
} from "@medusajs/ui"
import { useEffect, useState } from "react"

const roundCop = (val: number) => Math.max(100, Math.round(val))

// Fórmula Grandes Industrias: Precio Venta = Costo / (1 - %/100)
const getIndustrialDivisor = (marginPct: number) => {
  const safe = Math.min(95, Math.max(-90, Number(marginPct) || 0))
  return Math.max(0.05, (100 - safe) / 100)
}

const calcIndustrialPrice = (
  cost: number,
  marginPct: number,
  discountPct = 0
) => {
  const divisor = getIndustrialDivisor(marginPct)
  const discFactor = Math.max(0.1, 1 - (Number(discountPct) || 0) / 100)
  return roundCop((cost / divisor) * discFactor)
}

const ProductBarcodeImageWidget = ({ data }: { data: any }) => {
  const productId = data?.id
  const [barcode, setBarcode] = useState<string>("")
  const [imageUrl, setImageUrl] = useState<string>("")
  const [costCop, setCostCop] = useState<string>("5000")
  const [detalMarginPct, setDetalMarginPct] = useState<string>("20")
  const [mayorMarginPct, setMayorMarginPct] = useState<string>("15")
  const [discountPct, setDiscountPct] = useState<string>("0")
  const [detalPrice, setDetalPrice] = useState<string>("6250")
  const [mayorPrice, setMayorPrice] = useState<string>("5882")
  const [detalLabel, setDetalLabel] = useState<string>("")
  const [mayorLabel, setMayorLabel] = useState<string>("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!data) return
    const variants = data.variants || []
    const detalVar =
      variants.find(
        (v: any) =>
          v.title?.toLowerCase().includes("detal") ||
          v.sku?.toUpperCase().startsWith("DETAL")
      ) || variants[0]
    const mayorVar =
      variants.find(
        (v: any) =>
          v.title?.toLowerCase().includes("mayor") ||
          v.sku?.toUpperCase().startsWith("MAYOR")
      ) || variants[1]

    const getCop = (v: any, fb: number) => {
      const p = v?.prices?.find(
        (pr: any) => pr.currency_code?.toLowerCase() === "cop"
      )
      return p?.amount ?? fb
    }

    const dPrice = getCop(detalVar, 6250)
    const mPrice = getCop(mayorVar, 5882)
    const meta = data.metadata || {}

    const bc =
      meta.barcode ||
      detalVar?.barcode ||
      detalVar?.ean ||
      `77000${(data.id || "").slice(-8).replace(/\D/g, "5")}`

    const dPct =
      meta.detal_margin_pct !== undefined ? Number(meta.detal_margin_pct) : 20
    const cCop =
      Number(meta.cost_cop) ||
      roundCop(dPrice * getIndustrialDivisor(dPct))
    const mPct =
      meta.mayor_margin_pct !== undefined ? Number(meta.mayor_margin_pct) : 15
    const disc = Number(meta.discount_pct || 0)

    setBarcode(bc)
    setImageUrl(data.thumbnail || data.images?.[0]?.url || "")
    setCostCop(String(cCop))
    setDetalMarginPct(String(dPct))
    setMayorMarginPct(String(mPct))
    setDiscountPct(String(disc))
    setDetalPrice(String(dPrice))
    setMayorPrice(String(mPrice))
    setDetalLabel(meta.detal_label || "Unidad")
    setMayorLabel(meta.mayor_label || "Precio Mayorista Tienda")
  }, [data])

  const recalc = (
    cStr: string,
    dPctStr: string,
    mPctStr: string,
    discStr: string
  ) => {
    const cost = Number(cStr) || 0
    const dPct = Number(dPctStr) || 0
    const mPct = Number(mPctStr) || 0
    const disc = Math.min(90, Math.max(0, Number(discStr) || 0))
    if (cost > 0) {
      setDetalPrice(String(calcIndustrialPrice(cost, dPct, disc)))
      setMayorPrice(String(calcIndustrialPrice(cost, mPct, disc)))
    }
  }

  const generateEAN = () => {
    setBarcode(`770${Math.floor(1000000000 + Math.random() * 9000000000)}`)
  }

  const handleQuickSave = async () => {
    if (!productId) return
    setSaving(true)
    try {
      const res = await fetch("/admin/pos-manager", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          productId,
          barcode,
          imageUrl,
          costCop: Number(costCop),
          detalMarginPct: Number(detalMarginPct),
          mayorMarginPct: Number(mayorMarginPct),
          mayorUnits: 1,
          discountPct: Number(discountPct),
          detalPriceCop: Number(detalPrice),
          mayorPriceCop: Number(mayorPrice),
          detalLabel,
          mayorLabel,
        }),
      })
      if (!res.ok) throw new Error("Error")
      toast.success(
        "¡Porcentajes, Precios COP, Código de Barras e Imagen actualizados!"
      )
      window.location.reload()
    } catch {
      toast.error("Error al guardar cambios rápidos")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Container className="p-4 sm:p-6 border-2 border-emerald-500/30">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Badge color="green">CALCULADORA DE PORCENTAJES (%)</Badge>
            <Badge color="blue">EAN-13 / GS1 770</Badge>
          </div>
          <Heading level="h2" className="text-sm sm:text-base">
            Control Individual: Precios Detal y Mayorista Tiendas (Sin Mínimos)
          </Heading>
          <Text className="text-xs text-ui-fg-subtle">
            Ajusta el Costo Base y los Porcentajes (%) Al Detal (20%) y Mayorista Tiendas (15%) en Pesos Colombianos ($ COP).
          </Text>
        </div>

        <div className="bg-ui-bg-subtle px-4 py-2 rounded-lg border text-center font-mono shrink-0">
          <div className="tracking-[3px] font-extrabold text-sm">
            ||| |||| || |||| |||
          </div>
          <div className="text-xs font-bold">{barcode || "7700000000000"}</div>
        </div>
      </div>

      {/* Row 1: Cost & Percentages Calculator */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-ui-bg-subtle p-3.5 sm:p-4 rounded-xl border mb-4">
        <div>
          <Text className="text-xs font-bold mb-1">
            💵 Costo Base ($ COP)
          </Text>
          <Input
            type="text"
            inputMode="numeric"
            value={costCop}
            onChange={(e) => {
              const v = e.target.value.replace(/[^0-9]/g, "")
              setCostCop(v)
              recalc(v, detalMarginPct, mayorMarginPct, discountPct)
            }}
          />
        </div>

        <div>
          <Text className="text-xs font-bold mb-1">
            🛍️ % Ganancia Detal Personas
          </Text>
          <Input
            type="text"
            inputMode="numeric"
            value={detalMarginPct}
            onChange={(e) => {
              const v = e.target.value.replace(/[^0-9]/g, "")
              setDetalMarginPct(v)
              recalc(costCop, v, mayorMarginPct, discountPct)
            }}
          />
        </div>

        <div>
          <Text className="text-xs font-bold mb-1">
            📦 % Ganancia Mayorista Tiendas
          </Text>
          <Input
            type="text"
            inputMode="numeric"
            value={mayorMarginPct}
            onChange={(e) => {
              const v = e.target.value.replace(/[^0-9]/g, "")
              setMayorMarginPct(v)
              recalc(costCop, detalMarginPct, v, discountPct)
            }}
          />
        </div>

        <div>
          <Text className="text-xs font-bold mb-1">
            🏷️ % Descuento Oferta
          </Text>
          <Input
            type="text"
            inputMode="numeric"
            value={discountPct}
            onChange={(e) => {
              const v = e.target.value.replace(/[^0-9]/g, "")
              setDiscountPct(v)
              recalc(costCop, detalMarginPct, mayorMarginPct, v)
            }}
          />
        </div>
      </div>

      {/* Row 2: Resulting Prices, Barcode & Image */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div>
          <Text className="text-xs font-bold mb-1">
            🛍️ Precio Detal Personas ($ COP)
          </Text>
          <Input
            type="text"
            inputMode="numeric"
            value={detalPrice}
            onChange={(e) => setDetalPrice(e.target.value.replace(/[^0-9]/g, ""))}
          />
        </div>

        <div>
          <Text className="text-xs font-bold mb-1">
            📦 Precio Mayorista Tiendas ($ COP)
          </Text>
          <Input
            type="text"
            inputMode="numeric"
            value={mayorPrice}
            onChange={(e) => setMayorPrice(e.target.value.replace(/[^0-9]/g, ""))}
          />
        </div>

        <div>
          <Text className="text-xs font-bold mb-1">
            🔫 Código de Barras (EAN-13 / Lector POS)
          </Text>
          <div className="flex gap-2">
            <Input
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="770..."
            />
            <Button variant="secondary" type="button" onClick={generateEAN} className="shrink-0">
              🎲 770
            </Button>
          </div>
        </div>

        <div>
          <Text className="text-xs font-bold mb-1">
            🖼️ URL de Imagen Principal
          </Text>
          <div className="flex gap-2 items-center">
            <Input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
            />
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Preview"
                className="w-9 h-9 rounded object-cover border shrink-0"
              />
            )}
          </div>
        </div>

        <div>
          <Text className="text-xs font-bold mb-1">
            🛍️ Etiqueta Detal Personas
          </Text>
          <Input
            value={detalLabel}
            onChange={(e) => setDetalLabel(e.target.value)}
          />
        </div>

        <div>
          <Text className="text-xs font-bold mb-1">
            📦 Etiqueta Mayorista Tiendas
          </Text>
          <Input
            value={mayorLabel}
            onChange={(e) => setMayorLabel(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <Button
          variant="primary"
          isLoading={saving}
          onClick={handleQuickSave}
          className="w-full sm:w-auto justify-center"
        >
          💾 Guardar Porcentajes (%), Precios e Imagen
        </Button>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details.before",
})

export default ProductBarcodeImageWidget
