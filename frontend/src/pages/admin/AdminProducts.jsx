import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  
  // Available Authentic Flacon Image Assets in /uploads/
  const availableImages = [
    { value: 'executive.jpg', label: 'Executive (Obsidian & Gold Flacon)' },
    { value: 'casaroma.jpg', label: 'Casaroma (Warm Amber Octagonal Decanter)' },
    { value: 'dream-night.jpg', label: 'Dream Night (Amethyst Purple Flacon)' },
    { value: 'extreme-black.jpg', label: 'Extreme Black (Midnight Noir Flacon)' },
    { value: 'millionaire.jpg', label: 'Millionaire (Cognac Gold Decanter)' },
    { value: 'senorita.jpg', label: 'Senorita (Ruby Red Curved Decanter)' },
    { value: 'blue-secrets.jpg', label: 'Blue Secrets (Deep Cobalt Blue Decanter)' },
    { value: 'mauve.jpg', label: 'Mauve (Sapphire Crystal Jewel Flacon)' },
    { value: 'royal-vale.jpg', label: 'Royal Vale (Imperial Cylindrical Gold Decanter)' }
  ];

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    sku: '',
    regular_price: '',
    sale_price: '',
    stock_quantity: '50',
    short_description: '',
    description: '',
    top_notes: '',
    heart_notes: '',
    base_notes: '',
    image: 'executive.jpg',
    category_id: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.getAdminProducts(),
        api.getCategories()
      ]);
      if (prodRes.success) setProducts(prodRes.data || []);
      if (catRes.success) setCategories(catRes.data || []);
    } catch (err) {
      console.error('Failed to load products/categories', err);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      slug: '',
      sku: '',
      regular_price: '',
      sale_price: '',
      stock_quantity: '50',
      short_description: '',
      description: '',
      top_notes: '',
      heart_notes: '',
      base_notes: '',
      image: 'executive.jpg',
      category_id: categories[0]?.id || '1'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    
    // Determine category ID from category_slugs or category names
    let matchedCatId = product.category_id || '';
    if (!matchedCatId && product.categories && categories.length > 0) {
      const firstCat = categories.find(c => product.categories.includes(c.name));
      if (firstCat) matchedCatId = firstCat.id;
    }
    if (!matchedCatId && categories.length > 0) {
      matchedCatId = categories[0].id;
    }

    setFormData({
      name: product.title || product.name || '',
      slug: product.slug || '',
      sku: product.sku || '',
      regular_price: product.regular_price || '',
      sale_price: product.sale_price !== null && product.sale_price !== undefined ? product.sale_price : '',
      stock_quantity: product.stock_quantity !== undefined ? String(product.stock_quantity) : '50',
      short_description: product.short_desc || product.short_description || '',
      description: product.description || '',
      top_notes: product.top_notes || '',
      heart_notes: product.heart_notes || '',
      base_notes: product.base_notes || '',
      image: product.thumbnail || product.image || 'executive.jpg',
      category_id: matchedCatId
    });
    setIsModalOpen(true);
  };

  const handleNameChange = (e) => {
    const val = e.target.value;
    const autoSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setFormData(prev => ({
      ...prev,
      name: val,
      slug: editingProduct ? prev.slug : (autoSlug ? `${autoSlug}-extrait-de-parfum` : '')
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: formData.name,
        name: formData.name,
        slug: formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        sku: formData.sku,
        regular_price: parseFloat(formData.regular_price),
        sale_price: formData.sale_price ? parseFloat(formData.sale_price) : null,
        stock_quantity: parseInt(formData.stock_quantity) || 0,
        short_desc: formData.short_description,
        short_description: formData.short_description,
        description: formData.description,
        top_notes: formData.top_notes,
        heart_notes: formData.heart_notes,
        base_notes: formData.base_notes,
        thumbnail: formData.image || 'executive.jpg',
        image: formData.image || 'executive.jpg',
        category_ids: formData.category_id ? [parseInt(formData.category_id)] : [],
        category_id: formData.category_id ? parseInt(formData.category_id) : null
      };

      let res;
      if (editingProduct) {
        res = await api.updateProduct(editingProduct.id, payload);
      } else {
        res = await api.createProduct(payload);
      }

      if (res.success) {
        setMessage(editingProduct ? `Fragrance "${formData.name}" updated successfully.` : `New fragrance "${formData.name}" created successfully.`);
        setIsModalOpen(false);
        loadData();
      } else {
        alert(res.message || 'Operation failed');
      }
    } catch (err) {
      alert('Error saving product: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId, name) => {
    if (!window.confirm(`Are you certain you wish to permanently delete "${name}"?\n\nWarning: This action is permanent and cannot be undone.`)) return;

    try {
      const res = await api.deleteProduct(productId);
      if (res.success) {
        setMessage(`Fragrance "${name}" permanently removed.`);
        loadData();
      } else {
        alert(res.message || 'Delete failed.');
      }
    } catch (err) {
      alert('Error deleting: ' + err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-luxury-gold">Catalog Management</h1>
          <p className="text-luxury-subtext text-xs mt-1">Configure luxury fragrances, olfactory notes &amp; inventory</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-5 py-2.5 bg-luxury-gold text-luxury-black font-semibold rounded text-xs uppercase tracking-wider hover:bg-luxury-gold-light transition-all shadow-md active:scale-95 flex items-center gap-1.5"
        >
          <span>+</span>
          <span>Add New Fragrance</span>
        </button>
      </div>

      {/* Confirmation Notification Banner */}
      {message && (
        <div className="p-3 bg-green-950/40 border border-green-800 text-green-300 text-xs rounded flex justify-between items-center animate-fadeIn">
          <div className="flex items-center gap-2">
            <span>✓</span>
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage('')} className="text-green-400 hover:text-white font-bold ml-4">✕</button>
        </div>
      )}

      {/* Products Table */}
      {loading ? (
        <div className="py-20 text-center text-luxury-gold animate-pulse text-xs uppercase tracking-wider">
          Loading Perfumes Catalog...
        </div>
      ) : (
        <div className="bg-luxury-card border border-luxury-border rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-luxury-black/80 border-b border-luxury-border text-luxury-gold uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-4 font-serif">Fragrance</th>
                  <th className="py-4 px-4 font-serif">SKU</th>
                  <th className="py-4 px-4 font-serif">Category</th>
                  <th className="py-4 px-4 font-serif">Price (PKR)</th>
                  <th className="py-4 px-4 font-serif">Sale Price</th>
                  <th className="py-4 px-4 font-serif">Stock</th>
                  <th className="py-4 px-4 text-right font-serif">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50 text-luxury-text">
                {products.map((prod) => {
                  const displayName = prod.title || prod.name || 'Untitled Fragrance';
                  const displayThumbnail = prod.thumbnail || prod.image || 'executive.jpg';
                  const displayCategory = prod.categories?.join(', ') || prod.category_names || prod.category_name || 'Standard';

                  return (
                    <tr key={prod.id} className="hover:bg-luxury-black/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={`/uploads/${displayThumbnail}`}
                            alt={displayName}
                            className="w-11 h-11 object-cover rounded border border-luxury-border/80 bg-black/60 shadow-sm"
                            onError={(e) => { e.target.src = '/uploads/executive.jpg'; }}
                          />
                          <div>
                            <span className="font-semibold text-white block text-sm font-serif">{displayName}</span>
                            <span className="text-[11px] text-luxury-subtext font-mono">{prod.slug}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-luxury-subtext">
                        {prod.sku || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-luxury-gold font-medium">
                        {displayCategory}
                      </td>
                      <td className="py-3 px-4 font-mono font-medium">
                        Rs. {Number(prod.regular_price).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-mono text-amber-400">
                        {prod.sale_price ? `Rs. ${Number(prod.sale_price).toLocaleString()}` : '—'}
                      </td>
                      <td className="py-3 px-4 font-mono">
                        <span className={`px-2.5 py-1 rounded text-[11px] font-medium inline-block ${
                          Number(prod.stock_quantity) <= 5
                            ? 'bg-red-950/80 text-red-300 border border-red-800'
                            : Number(prod.stock_quantity) <= 15
                            ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                            : 'bg-green-950/80 text-green-300 border border-green-800'
                        }`}>
                          {prod.stock_quantity} in stock
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openEditModal(prod)}
                          className="px-3.5 py-1.5 bg-luxury-black border border-luxury-gold/40 text-luxury-gold rounded hover:bg-luxury-gold hover:text-black transition-all text-xs font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(prod.id, displayName)}
                          className="px-3.5 py-1.5 bg-red-950/40 border border-red-900/60 text-red-300 rounded hover:bg-red-900/80 hover:text-white transition-all text-xs font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111111] border border-luxury-gold/40 rounded-2xl max-w-2xl w-full p-6 md:p-8 my-8 space-y-6 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-luxury-border pb-4">
              <div>
                <h2 className="font-serif text-2xl text-luxury-gold">
                  {editingProduct ? `Edit Fragrance: ${formData.name}` : 'Add New Fragrance'}
                </h2>
                <p className="text-zinc-400 text-xs mt-0.5">
                  {editingProduct ? 'Update pricing, olfactory pyramid, and stock levels' : 'Enter fragrance coordinates to publish directly to the storefront'}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white text-xl p-1"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {/* Name & Slug */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Fragrance Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleNameChange}
                    placeholder="e.g. Executive Extrait"
                    className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g. executive-extrait-de-parfum"
                    className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none font-mono"
                  />
                </div>
              </div>

              {/* SKU, Regular Price, Sale Price */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">SKU</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="e.g. ALMA-EXE-50"
                    className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Regular Price (PKR) *</label>
                  <input
                    type="number"
                    step="1"
                    required
                    value={formData.regular_price}
                    onChange={(e) => setFormData({ ...formData, regular_price: e.target.value })}
                    placeholder="e.g. 9500"
                    className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Sale Price (PKR)</label>
                  <input
                    type="number"
                    step="1"
                    value={formData.sale_price}
                    onChange={(e) => setFormData({ ...formData, sale_price: e.target.value })}
                    placeholder="Leave blank if no discount"
                    className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none font-mono"
                  />
                </div>
              </div>

              {/* Stock Quantity & Flacon Image Selector */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                    placeholder="e.g. 50"
                    className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Product Flacon Image</label>
                  <div className="flex gap-2 items-center">
                    <select
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      className="flex-1 bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none"
                    >
                      {availableImages.map(img => (
                        <option key={img.value} value={img.value}>{img.label}</option>
                      ))}
                    </select>
                    <img
                      src={`/uploads/${formData.image || 'executive.jpg'}`}
                      alt="Thumbnail Preview"
                      className="w-9 h-9 object-cover rounded border border-luxury-gold/50 bg-black/60 shadow"
                      onError={(e) => { e.target.src = '/uploads/executive.jpg'; }}
                    />
                  </div>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Fragrance Collection / Category *</label>
                <select
                  required
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none"
                >
                  <option value="">Select Category Collection</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name} Collection ({c.description || c.slug})</option>
                  ))}
                </select>
              </div>

              {/* Olfactory Notes Pyramid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Top Notes (Opening)</label>
                  <input
                    type="text"
                    value={formData.top_notes}
                    onChange={(e) => setFormData({ ...formData, top_notes: e.target.value })}
                    placeholder="e.g. Calabrian Bergamot, Saffron"
                    className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Heart Notes (Bouquet)</label>
                  <input
                    type="text"
                    value={formData.heart_notes}
                    onChange={(e) => setFormData({ ...formData, heart_notes: e.target.value })}
                    placeholder="e.g. Bulgarian Rose, Smoked Amber"
                    className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Base Notes (Fixatives)</label>
                  <input
                    type="text"
                    value={formData.base_notes}
                    onChange={(e) => setFormData({ ...formData, base_notes: e.target.value })}
                    placeholder="e.g. Aged Agarwood, White Musk"
                    className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none"
                  />
                </div>
              </div>

              {/* Short & Full Description */}
              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Short Subtitle (Shown on Catalog Cards)</label>
                <input
                  type="text"
                  value={formData.short_description}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  placeholder="e.g. Smoked cardamom, rich tobacco, and precious aged agarwood."
                  className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-luxury-gold mb-1 font-semibold">Full Artisanal Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed storytelling describing the fragrance character, inspiration, and sillage profile..."
                  className="w-full bg-luxury-black border border-luxury-border rounded px-3 py-2 text-white focus:border-luxury-gold outline-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-luxury-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-luxury-border text-zinc-400 rounded hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold rounded hover:from-luxury-gold-light hover:to-yellow-400 disabled:opacity-50 transition-all shadow-lg active:scale-95"
                >
                  {saving ? 'Saving...' : (editingProduct ? 'Save Changes' : 'Publish Fragrance')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
