"use client"
import CustomCategorySlider from "./CustomCategorySlider";

function TextWithCategories() {
  return (
    <div className="w-full pt-section pl-0 md:pl-gutter grid md:grid-cols-[25%_auto] items-center overflow-hidden">

      {/* Text */}
      <div className="pl-gutter">
        <h2 className="text-h3 capitalize">Summer Essentials</h2>
      </div>

      {/* Categories Slider */}
      <div className="overflow-x-hidden">
        <CustomCategorySlider />
      </div>
    </div>
  )
}

export default TextWithCategories