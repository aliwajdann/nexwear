export type OptionValue = { id: string; label: string; image?: string };
export type ProductOption = { id: string; name: string; values: OptionValue[] };

type LegacyColor = { colorName?: string; colorCode?: string; image?: string; swatchImage?: string; images?: { url: string }[] };
export type OptionSource = {
  options?: ProductOption[];
  variants?: { sizes?: string[]; colors?: (LegacyColor | string)[] };
};

export function readOptions(product: OptionSource): ProductOption[] {
  if (Array.isArray(product.options)) return product.options;
  const options: ProductOption[] = [];
  const sizes = (product.variants?.sizes ?? []).filter(size => size?.trim());
  if (sizes.length) options.push({ id: 'size', name: 'Size', values: sizes.map(label => ({ id: label, label })) });
  const colors = (product.variants?.colors ?? []).flatMap(color => {
    if (typeof color === 'string') return color.trim() ? [{ id: color, label: color }] : [];
    const image = color.image || color.swatchImage || color.images?.[0]?.url;
    // The previous create form saved an unnamed black swatch even for products without colors.
    const label = color.colorName?.trim() || (color.colorCode !== '#000000' || image ? color.colorCode : '');
    return label ? [{ id: label, label, ...(image && { image }) }] : [];
  });
  if (colors.length) options.push({ id: 'color', name: 'Color', values: colors });
  return options;
}

export function optionError(options: ProductOption[]) {
  const names = new Set<string>();
  for (const option of options) {
    const name = option.name.trim().toLowerCase();
    if (!name) return 'Enter a name for every option.';
    if (names.has(name)) return 'Each option needs a different name.';
    names.add(name);
    if (!option.values.length) return `Add a value for ${option.name}.`;
    const labels = new Set<string>();
    for (const value of option.values) {
      const label = value.label.trim().toLowerCase();
      if (!label) return `Enter a name for every value in ${option.name}.`;
      if (labels.has(label)) return `Each value in ${option.name} needs a different name.`;
      labels.add(label);
    }
  }
  return '';
}

export function trimOptions(options: ProductOption[]) {
  return options.map(option => ({
    ...option, name: option.name.trim(),
    values: option.values.map(value => ({ ...value, label: value.label.trim() })),
  }));
}

export function includeOptionImages<T extends { url: string }>(media: T[], options: ProductOption[]) {
  const gallery: (T | { type: 'image'; url: string })[] = [...media];
  for (const option of options) {
    for (const { image } of option.values) {
      if (image && !gallery.some(item => item.url === image)) gallery.push({ type: 'image', url: image });
    }
  }
  return gallery;
}
