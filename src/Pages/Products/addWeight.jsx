import React from 'react';
import ProductAttributeManager from './ProductAttributeManager';

const WEIGHT_PRESETS = [
  '50g', '100g', '250g', '500g', '1kg', '2kg', '5kg', '10kg',
  '100ml', '250ml', '500ml', '1L', '2L',
];

const AddWeight = () => (
  <ProductAttributeManager
    attrKey="weight"
    badge="Product Attribute"
    title="Manage Product Weight & Volume"
    subtitle="Configure weight & liquid volume variants for grocery, beauty, hardware & marketplace listings."
    singularLabel="Weight"
    placeholder="e.g. 500g or bulk: 250g, 500g, 1kg, 2kg"
    heroGradient="linear-gradient(120deg, #0e7490 0%, #06b6d4 45%, #0ea5e9 80%, #10b981 100%)"
    accent="#0891b2"
    apiBase="/api/product/productWeight"
    presets={WEIGHT_PRESETS}
  />
);

export default AddWeight;
