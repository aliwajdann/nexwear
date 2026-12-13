"use client"
import ProductsWithoutPrices from './ProductsWithoutPrices'
import Link from 'next/link'

interface Props {
  category: string,
  subcategory: string,
  title: string,
  linktext: string,
  buttonlink: string
}

function TextAndProducts({ category, subcategory, title, linktext, buttonlink }: Props) {
  return (
    <div className="w-full pt-section pl-0 md:pl-gutter grid grid-cols-1 md:grid-cols-[20%_minmax(0,1fr)] items-center">

      {/* Text */}
      <div className="pl-gutter flex flex-col items-center justify-center">
        <h2 className="text-h3 capitalize">{title}</h2>
        <p className="text-center text-small md:text-body mb-4">
          Discover jewelry for every occasion
        </p>
        <Link href={buttonlink} className="text-small text-foreground underline">
          {linktext}
        </Link>
      </div>

      {/* Products List */}
      <div className="min-w-0">
        <ProductsWithoutPrices
          category={category}
          subcategory={subcategory}
          title=""
          linktext=""
          buttonlink=""
        />
      </div>
    </div>
  )
}

export default TextAndProducts
