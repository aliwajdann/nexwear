type CatalogProduct = {
  title?: string;
  category?: { slug?: string; name?: string };
  subcategory?: { slug?: string; name?: string };
  hidden?: boolean;
  visible?: boolean;
};
export function isLaunchProduct(product: CatalogProduct) {
  const category = (product.category?.slug || product.category?.name || '').toLowerCase();
  const title = (product.title || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  return ['jewellery', 'jewelry'].includes(category) &&
    product.hidden !== true && product.visible !== false &&
    !title.includes('chanel mini bag key chain') && !title.includes('chanel mini bag keychain');
}
