import React, { Suspense } from "react"

import VariantImageGallery from "@modules/products/components/image-gallery/variant-image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  return (
    <>
      <div
        className="content-container flex flex-col lg:flex-row lg:items-start gap-6 py-4 sm:py-6 relative"
        data-testid="product-container"
      >
        <div className="flex flex-col lg:sticky lg:top-28 lg:max-w-[300px] w-full gap-y-4 sm:gap-y-6 order-2 lg:order-1">
          <ProductInfo product={product} />
          <ProductTabs product={product} />
        </div>
        <div className="block w-full relative order-1 lg:order-2">
          <VariantImageGallery product={product} />
        </div>
        <div className="flex flex-col lg:sticky lg:top-28 lg:max-w-[340px] w-full gap-y-6 order-3">
          <ProductActions product={product} region={region} />
        </div>
      </div>
      <div
        className="content-container my-10 sm:my-16 lg:my-24"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
