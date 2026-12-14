type CatalogProduct = {
  title?: string;
  hidden?: boolean;
  visible?: boolean;
};

export function isStorefrontProduct(product: CatalogProduct) {
  const title = typeof product.title === 'string' ? product.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ') : '';
  return product.hidden !== true && product.visible !== false &&
    !title.includes('chanel mini bag key chain') && !title.includes('chanel mini bag keychain');
}
