function CollectionSectionTexts() {
  return (
    <section
      className="
    flex gap-2 md:gap-6 pt-section px-gutter
    overflow-x-auto md:overflow-x-visible
    snap-x snap-mandatory md:snap-none
  "
    >
      <div className="mb-8 max-w-3xl">
        <h2 className="text-h5 uppercase mb-2">Women’s Collection</h2>
        <p className="text-small text-muted">
          Intimissimi women’s collection is a one-stop-shop for all your needs.
          From underwear to outerwear, we carry the latest trends and styles in
          women’s fashion. Made with fine fabrics and attention to detail, our
          products are hard to beat.
        </p>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div>
          <h3 className="text-h6 uppercase mb-2">Knickers for you</h3>
          <p className="text-small text-muted">
            For comfort and care, try out our knickers for women. Offered in a
            variety of styles, we provide knickers that fit and flatter every
            woman’s body type. For figure-hugging clothing, thongs and G-strings
            are the perfect way to avoid any visible panty lines...
          </p>
        </div>
      </div>
    </section>
  )
}

export default CollectionSectionTexts