"use client"
import ProdsWithImg from './ProdsWithImg'

type Props = {
  title: string,
  tagline: string,
  linktext: string,
  image: string,
  buttonlink: string
  category: string,
  subcategory: string
}

function ImageAndProducts({ title, tagline, linktext, image, buttonlink, category, subcategory }: Props) {
  return (
    <div className="w-full pt-section pl-0 md:pl-gutter grid md:grid-cols-[40%_auto] items-center justify-center overflow-hidden">

      {/* Mobile header section */}
      <div className="md:hidden flex flex-col items-center justify-center">
        <div
          className={`flex items-center justify-center flex-col mb-heading ${tagline ? 'gap-0' : 'gap-3'
            }`}
        >
          <h2 className="text-center capitalize">{title}</h2>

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
      <div className="overflow-x-hidden">
        <ProdsWithImg
          category={category}
          subcategory={subcategory}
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