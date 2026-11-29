// import HeroSection from "@/components/HeroSectionn";
import HeroSection from "@/components/HeroSection/HeroSection";
import OnSaleSection from "@/components/OnSaleSection";
import ImageAndProducts from "@/components/ImageAndProducts";
import TextAndProducts from "@/components/TextAndProducts";
import PromoGrid from "@/components/PromoGrid";
import TextWithCategories from "@/components/TextWithCategories";
import ServicesSection from "@/components/ServicesSection";
import CollectionSectionTexts from "@/components/CollectionSectionTexts"


export default function Home() {

  return (
    <>
      <HeroSection />
      <OnSaleSection
        category="jewellery"
        subcategory="necklaces"
        title="BestSellers on sale"
      />
      <ImageAndProducts
        image="https://raw.githubusercontent.com/aliwajdann/Velano-Assets/main/banners/Elegant%20Burgundy%20Jewellery%20Portrait-1.png"

        title="Winter Collection" tagline="" linktext="View All" buttonlink="category/jewellery"
        category="jewellery"
        subcategory="necklaces"
      />
      <TextAndProducts
        // category="intimates"
        // subcategory="bras"
        category="jewellery"
        subcategory="necklaces"
        title="Jewellery"
        // title="Intimates"
        linktext="View All"
        buttonlink="/category/jewellery/necklaces"
      // buttonlink="/category/intimates/bras"
      />
      <ImageAndProducts
        title="The perfect combo"
        // tagline="Light tank tops and briefs to match in many colours"
        tagline=""
        linktext="View All"
        // buttonlink="category/intimates/bras"
        buttonlink="/category/jewellery/necklaces"
        // category="intimates"
        category="jewellery"
        subcategory="necklaces"
        image="https://raw.githubusercontent.com/aliwajdann/Velano-Assets/main/banners/Elegant%20Pearl%20Jewellery%20Portrait.png"


      // subcategory="bras"
      />
      <TextWithCategories />
      {/* <PromoGrid /> */}
      <ServicesSection />
      <CollectionSectionTexts />
    </>
  );
}
