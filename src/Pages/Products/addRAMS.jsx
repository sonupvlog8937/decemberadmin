import React from 'react';
import ProductAttributeManager from './ProductAttributeManager';

const RAM_PRESETS = ['2GB', '3GB', '4GB', '6GB', '8GB', '12GB', '16GB', '24GB', '32GB', '64GB'];

const AddRAMS = () => (
  <ProductAttributeManager
    attrKey="ram"
    badge="Product Attribute"
    title="Manage Product RAM Options"
    subtitle="Configure RAM variants shown across Add & Edit Product pages (electronics, mobiles & laptops)."
    singularLabel="RAM"
    placeholder="e.g. 8GB or bulk: 4GB, 6GB, 8GB, 12GB"
    heroGradient="linear-gradient(120deg, #4f46e5 0%, #7c3aed 45%, #a855f7 80%, #ec4899 100%)"
    accent="#7c3aed"
    apiBase="/api/product/productRAMS"
    presets={RAM_PRESETS}
  />
);

export default AddRAMS;
