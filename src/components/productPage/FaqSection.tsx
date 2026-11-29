function FaqSection() {
  return (
    <div className="pt-section px-gutter">
      <h2 className="text-h4 mb-heading">FAQs</h2>
      <div className="space-y-4">
        <div>
          <h3 className="text-h6">Q: Is this product original?</h3>
          <p className="text-small text-muted">
            Absolutely. We guarantee 100% originality and premium quality.
          </p>
        </div>
        <div>
          <h3 className="text-h6">Q: How many days will it take to deliver?</h3>
          <p className="text-small text-muted">
            It usually takes 2–5 working days across Pakistan.
          </p>
        </div>
        <div>
          <h3 className="text-h6">Q: Is there any return or exchange?</h3>
          <p className="text-small text-muted">
            Yes! Check our return policy below for full details.
          </p>
        </div>
        <p className="text-caption text-muted">
          Note: Actual product color may vary slightly from the image
        </p>
      </div>
    </div>
  )
}

export default FaqSection