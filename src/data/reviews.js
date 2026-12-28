/**
 * No verbatim customer testimonials were available to carry over from the
 * source site, and German competition law (UWG §5b) treats fabricated
 * customer reviews presented as genuine as unlawful. Instead of inventing
 * fake named reviewers, this page pairs an honest link to the business's
 * real Google reviews with brand-voice statements — styled like quotes,
 * but framed as the business's own promise rather than attributed testimony.
 */
export const googleReviewUrl =
  'https://maps.google.com/maps?cid=15111201641179252062'

// Last verified Google review summary, not a live API request.
export const googleReviewSnapshot = Object.freeze({ rating: 5.0, count: 22, verifiedOn: '2026-12-28' })

export const brandQuotes = [
  {
    quote: 'Wir nehmen Ihre Textilien persönlich entgegen und beraten Sie zur passenden Pflege.',
    context: 'Unser Anspruch an Annahme und Beratung',
  },
  {
    quote: 'Ein besonderes Kleid verdient besondere Aufmerksamkeit.',
    context: 'Unsere Haltung zur Brautkleidreinigung',
  },
  {
    quote: 'Vertrauen entsteht durch klare Preise, nicht durch Versprechen.',
    context: 'Unser Verständnis von Transparenz',
  },
]
