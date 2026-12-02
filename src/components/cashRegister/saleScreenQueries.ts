/** Screen sizes of the sale screen, shared by its layout and the shift panel (same as the gym). */

/** From here both columns fit side by side (tablet landscape and up). */
export const TWO_COLUMNS_QUERY = '(min-width:1024px)'

/** Phones: the shift panel takes the whole width and the cards shrink. */
export const PHONE_QUERY = '(max-width:599.95px)'

/**
 * Short screens (a phone in landscape): the fixed parts alone would fill the height and
 * leave the cart or the sale list with no room, so there the page or the panel scrolls.
 */
export const SHORT_QUERY = '(max-height:599.95px)'
