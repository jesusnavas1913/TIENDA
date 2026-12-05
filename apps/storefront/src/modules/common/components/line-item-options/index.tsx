import { HttpTypes } from "@medusajs/types"
import { Text } from "@modules/common/components/ui"

type LineItemOptionsProps = {
  variant: HttpTypes.StoreProductVariant | undefined
  "data-testid"?: string
  "data-value"?: HttpTypes.StoreProductVariant
}

const formatVariantLabel = (title?: string | null) => {
  if (!title) return "Detal (Personas)"
  const lower = title.toLowerCase()
  if (lower.includes("mayor")) return "📦 Mayorista (Tiendas)"
  if (lower.includes("detal")) return "🛍️ Detal (Personas)"
  return title
}

const LineItemOptions = ({
  variant,
  "data-testid": dataTestid,
  "data-value": dataValue,
}: LineItemOptionsProps) => {
  return (
    <Text
      data-testid={dataTestid}
      data-value={dataValue}
      className="inline-block txt-medium text-ui-fg-subtle w-full overflow-hidden text-ellipsis"
    >
      Modalidad: {formatVariantLabel(variant?.title)}
    </Text>
  )
}

export default LineItemOptions
