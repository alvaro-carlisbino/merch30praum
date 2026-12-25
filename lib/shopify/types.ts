export interface ShopifyMoney {
  amount: string;
  currencyCode: string;
}

export interface ShopifyImage {
  url: string;
  altText: string | null;
}

export interface LiveVariant {
  id: string;
  title: string;
  available: boolean;
  priceBRL: number;
}

// Produto como está na loja agora, já sem o formato do GraphQL.
export interface LiveProduct {
  handle: string;
  title: string;
  productType: string;
  tags: string[];
  available: boolean;
  priceBRL: number;
  compareAtPriceBRL: number | null;
  images: string[];
  variants: LiveVariant[];
  details: ProductDetails;
}

export interface SizeTable {
  // Primeira coluna é o tamanho; as outras são as medidas, em centímetros.
  measures: string[];
  rows: { size: string; values: string[] }[];
}

// Ficha da peça lida da descrição oficial. Só texto puro: o HTML da loja nunca
// é injetado na página.
export interface ProductDetails {
  about: string[];
  care: string | null;
  sizeTable: SizeTable | null;
}

export interface CartLine {
  id: string;
  quantity: number;
  variantId: string;
  size: string;
  handle: string;
  title: string;
  image: string | null;
  available: boolean;
  unitPrice: ShopifyMoney;
  total: ShopifyMoney;
}

export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  subtotal: ShopifyMoney;
  lines: CartLine[];
}
