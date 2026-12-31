"use client"
import ProdsWithImg from './ProdsWithImg'
import type { StoreProduct } from '@/lib/productData'

type Props = {
  title: string,
  tagline: string,
  linktext: string,
  image: string,
  buttonlink: string
  products: StoreProduct[],
  loading: boolean
}

function ImageAndProducts({ title, tagline, linktext, image, buttonlink, products, loading }: Props) {
  return (
    <div className="w-full pt-section pl-0 md:pl-gutter grid grid-cols-1 md:grid-cols-[40%_minmax(0,1fr)] items-center">

      {/* Mobile header section */}
      <div className="md:hidden flex flex-col items-center justify-center">
        <div
          className={`flex items-center justify-center flex-col mb-heading ${tagline ? 'gap-0' : 'gap-3'
            }`}
        >
          <h2 className="text-h3 text-center capitalize">{title}</h2>

          {tagline && <p className="text-center text-small mb-4">{tagline}</p>}

          <a href={buttonlink} className="text-center text-small text-foreground underline font-medium">
            {linktext}
          </a>
        </div>
      </div>

      {/* Image */}
      <div className="w-full px-gutter md:px-0">
        <img className="w-full object-cover rounded-sm" src={image} alt="" />
      </div>

      {/* Products List */}
      <div className="min-w-0">
        <ProdsWithImg
          products={products}
          loading={loading}
          title={title}
          linktext={linktext}
          tagline={tagline}
          buttonlink={buttonlink}
        />
      </div>
    </div>
  )
}

export default ImageAndProducts