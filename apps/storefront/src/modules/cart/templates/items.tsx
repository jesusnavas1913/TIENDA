import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"
import { Heading, Table } from "@modules/common/components/ui"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
}

const ItemsTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = cart?.items
  const sortedItems = items
    ? [...items].sort((a, b) =>
        (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
      )
    : null

  return (
    <div>
      <div className="pb-3 flex items-center justify-between">
        <Heading className="text-xl sm:text-[2rem] leading-tight sm:leading-[2.75rem] font-extrabold text-slate-900">
          🛒 Mi Carrito de Compra
        </Heading>
      </div>

      {/* Vista móvil en tarjetas limpias (sin desplazamiento horizontal) */}
      <div className="block md:hidden space-y-3">
        {sortedItems
          ? sortedItems.map((item) => (
              <Item
                key={item.id}
                item={item}
                layout="card"
                currencyCode={cart?.currency_code || "cop"}
              />
            ))
          : repeat(3).map((i) => (
              <div
                key={i}
                className="h-28 w-full rounded-xl bg-slate-100 animate-pulse"
              />
            ))}
      </div>

      {/* Vista tablet y escritorio en tabla estructurada */}
      <div className="hidden md:block w-full overflow-x-auto">
        <Table>
          <Table.Header className="border-t-0">
            <Table.Row className="text-ui-fg-subtle txt-medium-plus">
              <Table.HeaderCell className="!pl-0">Producto</Table.HeaderCell>
              <Table.HeaderCell></Table.HeaderCell>
              <Table.HeaderCell>Cantidad</Table.HeaderCell>
              <Table.HeaderCell className="hidden small:table-cell">
                Precio Unitario (COP)
              </Table.HeaderCell>
              <Table.HeaderCell className="!pr-0 text-right">
                Subtotal (COP)
              </Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {sortedItems
              ? sortedItems.map((item) => {
                  return (
                    <Item
                      key={item.id}
                      item={item}
                      layout="row"
                      currencyCode={cart?.currency_code || "cop"}
                    />
                  )
                })
              : repeat(5).map((i) => {
                  return <SkeletonLineItem key={i} />
                })}
          </Table.Body>
        </Table>
      </div>
    </div>
  )
}

export default ItemsTemplate
