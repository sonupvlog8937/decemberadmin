import React from 'react';
import ProductAttributeManager from './ProductAttributeManager';

const SIZE_PRESETS = [
  'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Free Size',
  '28', '30', '32', '34', '36', '6', '7', '8', '9', '10',
];

const AddSize = () => (
  <ProductAttributeManager
    attrKey="size"
    badge="Product Attribute"
    title="Manage Product Size Options"
    subtitle="Configure clothing, footwear & general size variants available in Add & Edit Product forms."
    singularLabel="Size"
    placeholder="e.g. XL or bulk: S, M, L, XL, XXL"
    heroGradient="linear-gradient(120deg, #be185d 0%, #ec4899 45%, #f43f5e 80%, #f97316 100%)"
    accent="#ec4899"
    apiBase="/api/product/productSize"
    presets={SIZE_PRESETS}
  />
);

export default AddSize;
