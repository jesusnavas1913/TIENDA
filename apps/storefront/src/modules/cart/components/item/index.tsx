"use client"

import { Table, Text, clx } from "@modules/common/components/ui"
import { updateLineItem } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import Thumbnail from "@modules/products/components/thumbnail"
import { useRouter } from "next/navigation"
import { useState } from "react"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  layout?: "row" | "card"
  currencyCode: string
}

const Item = ({
  item,
  type = "full",
  layout = "row",
  currencyCode,
}: ItemProps) => {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const changeQuantity = async (quantity: number) => {
    if (quantity < 1) return
    setError(null)
    setUpdating(true)

    await updateLineItem({
      lineId: item.id,
      quantity,
    })
      .then(() => {
        notifyCartUpdated()
        router.refresh()
      })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  if (layout === "card") {
    return (
      <div
        className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 flex flex-col gap-3"
        data-testid="product-row-mobile"
      >
        <div className="flex items-start gap-3">
          <LocalizedClientLink
            href={`/products/${item.product_handle}`}
            className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0"
          >
            <Thumbnail
              thumbnail={item.thumbnail}
              images={item.variant?.product?.images}
              size="square"
            />
          </LocalizedClientLink>
          <div className="flex-1 min-w-0">
            <LocalizedClientLink href={`/products/${item.product_handle}`}>
              <Text
                className="text-sm font-extrabold text-slate-900 line-clamp-2 leading-snug"
                data-testid="product-title-mobile"
              >
                {item.product_title}
              </Text>
            </LocalizedClientLink>
            <div className="mt-0.5 text-xs text-slate-600">
              <LineItemOptions
                variant={item.variant}
                data-testid="product-variant-mobile"
              />
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <span>Unit:</span>
              <LineItemUnitPrice
                item={item}
                style="tight"
                currencyCode={currencyCode}
              />
            </div>
          </div>
          <div className="text-right shrink-0">
            <LineItemPrice
              item={item}
              style="tight"
              currencyCode={currencyCode}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
          <DeleteButton
            id={item.id}
            data-testid="product-delete-button-mobile"
          >
            Quitar
          </DeleteButton>
          <div className="flex items-center gap-2">
            {updating && <Spinner />}
            <div className="flex items-center border border-slate-300 rounded-xl bg-white">
              <button
                type="button"
                aria-label="Disminuir cantidad"
                disabled={updating || item.quantity <= 1}
                onClick={() => changeQuantity(item.quantity - 1)}
                className="w-10 h-10 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 rounded-l-xl disabled:opacity-40"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-extrabold text-slate-900">
                {item.quantity}
              </span>
              <button
                type="button"
                aria-label="Aumentar cantidad"
                disabled={updating}
                onClick={() => changeQuantity(item.quantity + 1)}
                className="w-10 h-10 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 rounded-r-xl"
              >
                +
              </button>
            </div>
          </div>
        </div>
        <ErrorMessage error={error} data-testid="product-error-message-mobile" />
      </div>
    )
  }

  return (
    <Table.Row className="w-full" data-testid="product-row">
      <Table.Cell className="!pl-0 p-4 w-24">
        <LocalizedClientLink
          href={`/products/${item.product_handle}`}
          className={clx("flex", {
            "w-16": type === "preview",
            "small:w-24 w-12": type === "full",
          })}
        >
          <Thumbnail
            thumbnail={item.thumbnail}
            images={item.variant?.product?.images}
            size="square"
          />
        </LocalizedClientLink>
      </Table.Cell>

      <Table.Cell className="text-left">
        <Text
          className="txt-medium-plus text-ui-fg-base"
          data-testid="product-title"
        >
          {item.product_title}
        </Text>
        <LineItemOptions variant={item.variant} data-testid="product-variant" />
      </Table.Cell>

      {type === "full" && (
        <Table.Cell>
          <div className="flex gap-2 items-center">
            <DeleteButton id={item.id} data-testid="product-delete-button" />
            <div className="flex items-center border border-slate-300 rounded-xl bg-slate-50">
              <button
                type="button"
                disabled={updating || item.quantity <= 1}
                onClick={() => changeQuantity(item.quantity - 1)}
                className="w-8 h-9 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-200 rounded-l-xl disabled:opacity-40"
              >
                −
              </button>
              <span className="w-9 text-center text-sm font-extrabold text-slate-900">
                {item.quantity}
              </span>
              <button
                type="button"
                disabled={updating}
                onClick={() => changeQuantity(item.quantity + 1)}
                className="w-8 h-9 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-200 rounded-r-xl"
              >
                +
              </button>
            </div>
            {updating && <Spinner />}
          </div>
          <ErrorMessage error={error} data-testid="product-error-message" />
        </Table.Cell>
      )}

      {type === "full" && (
        <Table.Cell className="hidden small:table-cell">
          <LineItemUnitPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </Table.Cell>
      )}

      <Table.Cell className="!pr-0">
        <span
          className={clx("!pr-0", {
            "flex flex-col items-end h-full justify-center": type === "preview",
          })}
        >
          {type === "preview" && (
            <span className="flex gap-x-1 ">
              <Text className="text-ui-fg-muted">{item.quantity}x </Text>
              <LineItemUnitPrice
                item={item}
                style="tight"
                currencyCode={currencyCode}
              />
            </span>
          )}
          <LineItemPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </span>
      </Table.Cell>
    </Table.Row>
  )
}

export default Item
