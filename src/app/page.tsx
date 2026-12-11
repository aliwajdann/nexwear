import HeroSection from "@/components/HeroSection/HeroSection";
import Products from "@/components/products";
import OnSaleSection from "@/components/OnSaleSection";
import ImageAndProducts from "@/components/ImageAndProducts";
import TextAndProducts from "@/components/TextAndProducts";

export default function Home() {
  return <>
    <HeroSection />
    <OnSaleSection category="jewellery" subcategory="necklaces" title="Jewelry on sale" />
    <ImageAndProducts image="https://raw.githubusercontent.com/aliwajdann/Velano-Assets/main/banners/Elegant%20Burgundy%20Jewellery%20Portrait-1.png"
      title="Jewelry collection" tagline="" linktext="View all" buttonlink="/category/jewellery"
      category="jewellery" subcategory="necklaces" />
    <TextAndProducts category="jewellery" subcategory="necklaces" title="Jewelry"
      linktext="View all" buttonlink="/category/jewellery" />
    <ImageAndProducts image="https://raw.githubusercontent.com/aliwajdann/Velano-Assets/main/banners/Elegant%20Pearl%20Jewellery%20Portrait.png"
      title="Explore jewelry" tagline="" linktext="View all" buttonlink="/category/jewellery"
      category="jewellery" subcategory="necklaces" />
    {/* <Products /> */}
  </>;
}
