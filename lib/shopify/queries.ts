const MONEY = `amount currencyCode`;

// Contexto brasileiro: preço em real e mensagens de erro em português.
const CONTEXT = `@inContext(country: BR, language: PT_BR)`;

// As tags só saem com token; sem ele a consulta inteira seria recusada.
export function catalogQuery({ withTags }: { withTags: boolean }): string {
  return `
    query Catalog($first: Int!, $after: String) ${CONTEXT} {
      products(first: $first, after: $after, sortKey: CREATED_AT, reverse: true) {
        pageInfo { hasNextPage endCursor }
        edges {
          node {
            handle
            title
            productType
            ${withTags ? "tags" : ""}
            availableForSale
            descriptionHtml
            priceRange { minVariantPrice { ${MONEY} } }
            compareAtPriceRange { minVariantPrice { ${MONEY} } }
            images(first: 8) { edges { node { url altText } } }
            variants(first: 20) {
              edges { node { id title availableForSale price { ${MONEY} } } }
            }
          }
        }
      }
    }
  `;
}

// Estoque de uma peça na hora em que a página abre.
export const PRODUCT_STOCK = `
  query ProductStock($handle: String!) ${CONTEXT} {
    product(handle: $handle) {
      variants(first: 20) {
        edges { node { id availableForSale } }
      }
    }
  }
`;

const CART_FIELDS = `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost { subtotalAmount { ${MONEY} } }
    lines(first: 50) {
      edges {
        node {
          id
          quantity
          cost {
            totalAmount { ${MONEY} }
            amountPerQuantity { ${MONEY} }
          }
          merchandise {
            ... on ProductVariant {
              id
              title
              availableForSale
              image { url(transform: { maxWidth: 320 }) }
              product {
                handle
                title
                featuredImage { url(transform: { maxWidth: 320 }) }
              }
            }
          }
        }
      }
    }
  }
`;

const CART_RESULT = `
  cart { ...CartFields }
  userErrors { message }
  warnings { code message }
`;

export const CART_GET = `
  query CartGet($cartId: ID!) ${CONTEXT} {
    cart(id: $cartId) { ...CartFields }
  }
  ${CART_FIELDS}
`;

export const CART_CREATE = `
  mutation CartCreate($input: CartInput!) ${CONTEXT} {
    result: cartCreate(input: $input) { ${CART_RESULT} }
  }
  ${CART_FIELDS}
`;

export const CART_LINES_ADD = `
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) ${CONTEXT} {
    result: cartLinesAdd(cartId: $cartId, lines: $lines) { ${CART_RESULT} }
  }
  ${CART_FIELDS}
`;

export const CART_LINES_UPDATE = `
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) ${CONTEXT} {
    result: cartLinesUpdate(cartId: $cartId, lines: $lines) { ${CART_RESULT} }
  }
  ${CART_FIELDS}
`;

export const CART_LINES_REMOVE = `
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) ${CONTEXT} {
    result: cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { ${CART_RESULT} }
  }
  ${CART_FIELDS}
`;
