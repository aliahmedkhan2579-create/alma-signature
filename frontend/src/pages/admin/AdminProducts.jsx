import React, { useState, useEffect, useMemo, useRef } from 'react';
import { api } from '../../services/api';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isBackendOffline, setIsBackendOffline] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState('all'); // 'all', 'instock', 'lowstock', 'outofstock'

  // Master Photoshoot Flacon Preset Assets in /uploads/
  const presetFlacons = [
    { value: 'executive.jpg', name: 'Executive', desc: 'Obsidian & Gold Flacon' },
    { value: 'royal-vale.jpg', name: 'Royal Vale', desc: 'Imperial Cylindrical Gold Decanter' },
    { value: 'mauve.jpg', name: 'Mauve', desc: 'Sapphire Crystal Jewel Flacon' },
    { value: 'blue-secrets.jpg', name: 'Blue Secrets', desc: 'Deep Cobalt Blue Decanter' },
    { value: 'senorita.jpg', name: 'Senorita', desc: 'Ruby Red Curved Decanter' },
    { value: 'millionaire.jpg', name: 'Millionaire', desc: 'Cognac Gold Decanter' },
    { value: 'extreme-black.jpg', name: 'Extreme Black', desc: 'Midnight Noir Flacon' },
    { value: 'dream-night.jpg', name: 'Dream Night', desc: 'Amethyst Purple Flacon' },
    { value: 'casaroma.jpg', name: 'Casaroma', desc: 'Warm Amber Octagonal Decanter' }
  ];

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [activeFormTab, setActiveFormTab] = useState('general'); // 'general', 'pricing', 'media', 'notes'
  
  // Image Upload State inside modal
  const [uploadMode, setUploadMode] = useState('preset'); // 'preset' or 'upload'
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const fileInputRef = useRef(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    sku: '',
    regular_price: '',
    sale_price: '',
    stock_quantity: '50',
    stock_status: 'instock',
    is_featured: false,
    concentration: 'Extrait de Parfum',
    volume: '50ml / 1.7 fl oz',
    category_id: '',
    image: 'executive.jpg',
    short_description: '',
    description: '',
    top_notes: '',
    heart_notes: '',
    base_notes: ''
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete Confirmation Modal State
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Quick Status Toggle Loading State
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 4500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.getAdminProducts(),
        api.getCategories()
      ]);
      if (prodRes.isBackendOffline) setIsBackendOffline(true);
      if (prodRes.success) setProducts(prodRes.data || []);
      if (catRes.success) setCategories(catRes.data || []);
    } catch (err) {
      console.error('Failed to load catalog data', err);
      showToast('Failed to connect to backend catalog API.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const name = (prod.title || prod.name || '').toLowerCase();
      const sku = (prod.sku || '').toLowerCase();
      const slug = (prod.slug || '').toLowerCase();
      const notes = `${prod.top_notes || ''} ${prod.heart_notes || ''} ${prod.base_notes || ''}`.toLowerCase();
      const q = searchQuery.toLowerCase().trim();

      const matchesSearch = !q || name.includes(q) || sku.includes(q) || slug.includes(q) || notes.includes(q);

      // Category matching
      let matchesCategory = true;
      if (selectedCategory !== 'all') {
        const catSlugs = prod.category_slugs || [];
        const catNames = prod.categories || [];
        matchesCategory = catSlugs.includes(selectedCategory.toLowerCase()) || 
                          catNames.map(c => c.toLowerCase()).includes(selectedCategory.toLowerCase());
      }

      // Stock filter matching
      let matchesStock = true;
      const stockQty = Number(prod.stock_quantity) || 0;
      const stockStat = prod.stock_status || (stockQty > 0 ? 'instock' : 'outofstock');

      if (stockFilter === 'instock') {
        matchesStock = stockStat === 'instock' && stockQty > 0;
      } else if (stockFilter === 'lowstock') {
        matchesStock = stockQty > 0 && stockQty <= 5;
      } else if (stockFilter === 'outofstock') {
        matchesStock = stockStat === 'outofstock' || stockQty <= 0;
      }

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, searchQuery, selectedCategory, stockFilter]);

  // Catalog Statistics
  const stats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter(p => (p.stock_status === 'instock' || (Number(p.stock_quantity) > 0 && p.stock_status !== 'outofstock'))).length;
    const lowStock = products.filter(p => Number(p.stock_quantity) > 0 && Number(p.stock_quantity) <= 5).length;
    const outOfStock = products.filter(p => p.stock_status === 'outofstock' || Number(p.stock_quantity) <= 0).length;
    return { total, inStock, lowStock, outOfStock };
  }, [products]);

  // Open Modal: Add New
  const openAddModal = () => {
    setEditingProduct(null);
    setFormError('');
    setActiveFormTab('general');
    setUploadMode('preset');
    setImagePreviewUrl('/uploads/executive.jpg');
    setFormData({
      name: '',
      slug: '',
      sku: '',
      regular_price: '',
      sale_price: '',
      stock_quantity: '50',
      stock_status: 'instock',
      is_featured: false,
      concentration: 'Extrait de Parfum',
      volume: '50ml / 1.7 fl oz',
      category_id: categories[0]?.id ? String(categories[0].id) : '1',
      image: 'executive.jpg',
      short_description: '',
      description: '',
      top_notes: '',
      heart_notes: '',
      base_notes: ''
    });
    setIsModalOpen(true);
  };

  // Open Modal: Edit
  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormError('');
    setActiveFormTab('general');
    setUploadMode('preset');
    
    const currentImg = product.thumbnail || product.image || 'executive.jpg';
    setImagePreviewUrl(`/uploads/${currentImg}`);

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
      regular_price: product.regular_price ? String(product.regular_price) : '',
      sale_price: product.sale_price !== null && product.sale_price !== undefined ? String(product.sale_price) : '',
      stock_quantity: product.stock_quantity !== undefined ? String(product.stock_quantity) : '50',
      stock_status: product.stock_status || (Number(product.stock_quantity) > 0 ? 'instock' : 'outofstock'),
      is_featured: Boolean(product.is_featured),
      concentration: product.concentration || 'Extrait de Parfum',
      volume: product.volume || '50ml / 1.7 fl oz',
      category_id: String(matchedCatId),
      image: currentImg,
      short_description: product.short_desc || product.short_description || '',
      description: product.description || '',
      top_notes: product.top_notes || '',
      heart_notes: product.heart_notes || '',
      base_notes: product.base_notes || ''
    });
    setIsModalOpen(true);
  };

  // Name to slug generator
  const handleNameChange = (e) => {
    const val = e.target.value;
    const autoSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setFormData(prev => ({
      ...prev,
      name: val,
      slug: editingProduct ? prev.slug : (autoSlug ? `${autoSlug}-extrait-de-parfum` : '')
    }));
  };

  // Handle Image File Upload to API
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image file is too large. Please select a photo under 5MB.');
      return;
    }

    // Validate format
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setFormError('Invalid image format. Only JPG, PNG, and WebP images are allowed.');
      return;
    }

    setUploadingImage(true);
    setFormError('');

    try {
      const res = await api.uploadImage(file);
      if (res.success && res.data) {
        setFormData(prev => ({
          ...prev,
          image: res.data.filename
        }));
        setImagePreviewUrl(res.data.url);
        showToast('Flacon photograph uploaded successfully!', 'success');
      } else {
        setFormError(res.message || 'Image upload failed.');
      }
    } catch (err) {
      setFormError('Network error uploading image: ' + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  // Quick Stock Status Toggle (In Stock <-> Out of Stock)
  const handleToggleStatus = async (product) => {
    const newStatus = product.stock_status === 'outofstock' ? 'instock' : 'outofstock';
    const newQty = newStatus === 'instock' && Number(product.stock_quantity) <= 0 ? 25 : Number(product.stock_quantity);

    setTogglingId(product.id);
    try {
      const res = await api.updateProduct(product.id, {
        stock_status: newStatus,
        stock_quantity: newQty
      });
      if (res.success) {
        setProducts(prev => prev.map(p => {
          if (p.id === product.id) {
            return { ...p, stock_status: newStatus, stock_quantity: newQty };
          }
          return p;
        }));
        showToast(`"${product.title || product.name}" marked ${newStatus === 'instock' ? 'In Stock' : 'Out of Stock'}.`);
      } else {
        showToast(res.message || 'Failed to update stock status.', 'error');
      }
    } catch (err) {
      showToast('Error updating status: ' + err.message, 'error');
    } finally {
      setTogglingId(null);
    }
  };

  // Save Product (Create or Update)
  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validation
    if (!formData.name.trim()) {
      setFormError('Fragrance Name is required.');
      setActiveFormTab('general');
      return;
    }

    const regPrice = parseFloat(formData.regular_price);
    if (isNaN(regPrice) || regPrice <= 0) {
      setFormError('Regular Price must be a valid positive number in PKR.');
      setActiveFormTab('pricing');
      return;
    }

    let salePrice = null;
    if (formData.sale_price && formData.sale_price.trim() !== '') {
      salePrice = parseFloat(formData.sale_price);
      if (isNaN(salePrice) || salePrice <= 0) {
        setFormError('Sale Price must be a valid positive number.');
        setActiveFormTab('pricing');
        return;
      }
      if (salePrice >= regPrice) {
        setFormError('Sale Price must be less than the Regular Price (Rs. ' + regPrice.toLocaleString() + ').');
        setActiveFormTab('pricing');
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.name.trim(),
        name: formData.name.trim(),
        slug: formData.slug.trim() || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        sku: formData.sku.trim() || null,
        regular_price: regPrice,
        sale_price: salePrice,
        stock_quantity: parseInt(formData.stock_quantity) || 0,
        stock_status: formData.stock_status,
        is_featured: formData.is_featured ? 1 : 0,
        concentration: formData.concentration.trim() || 'Extrait de Parfum',
        volume: formData.volume.trim() || '50ml / 1.7 fl oz',
        short_desc: formData.short_description.trim() || null,
        short_description: formData.short_description.trim() || null,
        description: formData.description.trim() || null,
        top_notes: formData.top_notes.trim() || null,
        heart_notes: formData.heart_notes.trim() || null,
        base_notes: formData.base_notes.trim() || null,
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
        showToast(
          editingProduct
            ? `Fragrance "${formData.name}" updated successfully.`
            : `New fragrance "${formData.name}" published to catalog!`
        );
        setIsModalOpen(false);
        loadData();
      } else {
        setFormError(res.message || 'Operation could not be completed.');
      }
    } catch (err) {
      setFormError('Error saving fragrance: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Safe Deletion Handling
  const confirmDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      const res = await api.deleteProduct(productToDelete.id);
      if (res.success) {
        showToast(`Fragrance "${productToDelete.title || productToDelete.name}" permanently removed.`);
        setProductToDelete(null);
        loadData();
      } else {
        showToast(res.message || 'Failed to delete fragrance.', 'error');
      }
    } catch (err) {
      showToast('Error deleting fragrance: ' + err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-luxury-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-luxury-gold animate-pulse"></span>
            <span className="text-[11px] uppercase tracking-widest text-luxury-gold font-mono">Boutique Administration</span>
          </div>
          <h1 className="font-serif text-3xl md:text-4xl text-luxury-gold mt-1">Catalog Management</h1>
          <p className="text-luxury-subtext text-xs md:text-sm mt-1">
            Manage your artisanal fragrances, pricing, olfactory notes, and stock levels without technical complexity.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-6 py-3 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold rounded-lg text-xs md:text-sm uppercase tracking-wider hover:from-luxury-gold-light hover:to-yellow-400 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 font-serif cursor-pointer"
        >
          <span className="text-lg leading-none">+</span>
          <span>Add New Fragrance</span>
        </button>
      </div>

      {/* Floating Notification Toast */}
      {toast.show && (
        <div className={`p-4 rounded-lg border text-xs md:text-sm flex justify-between items-center shadow-xl transition-all ${
          toast.type === 'error'
            ? 'bg-red-950/90 border-red-800 text-red-200'
            : 'bg-zinc-900 border-luxury-gold/60 text-luxury-gold'
        }`}>
          <div className="flex items-center gap-3">
            <span className="text-base">{toast.type === 'error' ? '⚠️' : '✨'}</span>
            <span className="font-medium">{toast.message}</span>
          </div>
          <button
            onClick={() => setToast(prev => ({ ...prev, show: false }))}
            className="text-zinc-400 hover:text-white font-bold ml-4 text-xs uppercase"
          >
            ✕ Dismiss
          </button>
        </div>
      )}

      {/* Quick Catalog Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-luxury-card border border-luxury-border p-4 rounded-xl shadow-sm">
          <span className="text-luxury-subtext text-[11px] uppercase tracking-wider block">Total Fragrances</span>
          <span className="text-2xl font-serif text-white font-bold mt-1 block">{stats.total}</span>
          <span className="text-[10px] text-zinc-500 mt-1 block">Active luxury catalog items</span>
        </div>
        <div className="bg-luxury-card border border-luxury-border p-4 rounded-xl shadow-sm">
          <span className="text-luxury-subtext text-[11px] uppercase tracking-wider block">In Stock</span>
          <span className="text-2xl font-serif text-green-400 font-bold mt-1 block">{stats.inStock}</span>
          <span className="text-[10px] text-green-500/80 mt-1 block">Ready for fulfillment</span>
        </div>
        <div className="bg-luxury-card border border-luxury-border p-4 rounded-xl shadow-sm">
          <span className="text-luxury-subtext text-[11px] uppercase tracking-wider block">Low Stock (≤ 5)</span>
          <span className="text-2xl font-serif text-amber-400 font-bold mt-1 block">{stats.lowStock}</span>
          <span className="text-[10px] text-amber-500/80 mt-1 block">Consider batch replenishment</span>
        </div>
        <div className="bg-luxury-card border border-luxury-border p-4 rounded-xl shadow-sm">
          <span className="text-luxury-subtext text-[11px] uppercase tracking-wider block">Out of Stock</span>
          <span className="text-2xl font-serif text-red-400 font-bold mt-1 block">{stats.outOfStock}</span>
          <span className="text-[10px] text-red-500/80 mt-1 block">Sold out or deactivated</span>
        </div>
      </div>

      {/* Search and Category Filters Bar */}
      <div className="bg-luxury-card border border-luxury-border rounded-xl p-4 space-y-4 shadow-md">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fragrances by title, olfactory notes, SKU, or slug..."
              className="w-full bg-luxury-black border border-luxury-border rounded-lg pl-10 pr-10 py-2.5 text-xs md:text-sm text-white placeholder-zinc-500 focus:border-luxury-gold outline-none transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs bg-zinc-800 rounded-full w-5 h-5 flex items-center justify-center"
              >
                ✕
              </button>
            )}
          </div>

          {/* Stock Filter Selector */}
          <div className="flex items-center gap-2">
            <label className="text-luxury-subtext text-xs whitespace-nowrap hidden sm:inline">Stock Status:</label>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-xs text-white focus:border-luxury-gold outline-none"
            >
              <option value="all">All Inventory Statuses</option>
              <option value="instock">In Stock Only</option>
              <option value="lowstock">Low Stock (≤ 5 units)</option>
              <option value="outofstock">Out of Stock / Sold Out</option>
            </select>
          </div>
        </div>

        {/* Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          <span className="text-luxury-subtext text-[11px] uppercase tracking-wider font-mono mr-1">Collections:</span>
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-full transition-all whitespace-nowrap cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-luxury-gold text-luxury-black font-semibold shadow-sm'
                : 'bg-luxury-black border border-luxury-border text-zinc-300 hover:border-luxury-gold/60'
            }`}
          >
            All Fragrances ({products.length})
          </button>
          
          {categories.map((cat) => {
            const count = products.filter(p => {
              const slugs = p.category_slugs || [];
              const names = p.categories || [];
              return slugs.includes(cat.slug.toLowerCase()) || names.includes(cat.name);
            }).length;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3 py-1.5 rounded-full transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-luxury-gold text-luxury-black font-semibold shadow-sm'
                    : 'bg-luxury-black border border-luxury-border text-zinc-300 hover:border-luxury-gold/60'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}

          {(searchQuery || selectedCategory !== 'all' || stockFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setStockFilter('all');
              }}
              className="text-luxury-gold hover:underline text-[11px] ml-auto whitespace-nowrap pl-2 cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Products Presentation */}
      {loading ? (
        <div className="py-24 text-center bg-luxury-card border border-luxury-border rounded-xl">
          <div className="inline-block w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-luxury-gold font-serif text-sm uppercase tracking-wider">Accessing Vault Catalog...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-16 text-center bg-luxury-card border border-luxury-border rounded-xl p-8 space-y-3">
          <span className="text-3xl">🏺</span>
          <h3 className="font-serif text-lg text-white">No Fragrances Found</h3>
          <p className="text-luxury-subtext text-xs max-w-md mx-auto">
            No products match your active search or collection filter criteria.
          </p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setStockFilter('all'); }}
            className="px-4 py-2 border border-luxury-gold/50 text-luxury-gold rounded text-xs hover:bg-luxury-gold hover:text-black transition-all cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          {/* DESKTOP TABLE VIEW (hidden on small screens) */}
          <div className="hidden md:block bg-luxury-card border border-luxury-border rounded-xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-luxury-black/90 border-b border-luxury-border text-luxury-gold uppercase tracking-wider font-serif">
                  <tr>
                    <th className="py-4 px-4">Fragrance Flacon</th>
                    <th className="py-4 px-4">SKU / Volume</th>
                    <th className="py-4 px-4">Collection</th>
                    <th className="py-4 px-4">Regular Price</th>
                    <th className="py-4 px-4">Sale Price</th>
                    <th className="py-4 px-4">Stock &amp; Availability</th>
                    <th className="py-4 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-luxury-border/50 text-luxury-text">
                  {filteredProducts.map((prod) => {
                    const displayName = prod.title || prod.name || 'Untitled Fragrance';
                    const displayThumbnail = prod.thumbnail || prod.image || 'executive.jpg';
                    const displayCategory = prod.categories?.join(', ') || prod.category_names || prod.category_name || 'Signature';
                    const stockQty = Number(prod.stock_quantity) || 0;
                    const isOutOfStock = prod.stock_status === 'outofstock' || stockQty <= 0;

                    return (
                      <tr key={prod.id} className="hover:bg-luxury-black/50 transition-colors group">
                        {/* Fragrance Column */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 flex-shrink-0 bg-black/60 rounded border border-luxury-border/80 overflow-hidden shadow">
                              <img
                                src={`/uploads/${displayThumbnail}`}
                                alt={displayName}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={(e) => { e.target.src = '/uploads/executive.jpg'; }}
                              />
                              {prod.is_featured && (
                                <span className="absolute top-0 right-0 bg-luxury-gold text-black text-[9px] px-1 font-bold rounded-bl" title="Featured Signature">
                                  ★
                                </span>
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white text-sm font-serif">{displayName}</span>
                                {prod.is_featured && (
                                  <span className="text-[10px] text-amber-400 bg-amber-950/60 border border-amber-800/80 px-1.5 py-0.2 rounded font-sans">
                                    Featured
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-luxury-subtext font-mono block mt-0.5">{prod.slug}</span>
                              {prod.top_notes && (
                                <span className="text-[10px] text-zinc-500 italic block line-clamp-1 max-w-xs">
                                  {prod.top_notes}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* SKU / Volume */}
                        <td className="py-3 px-4">
                          <span className="font-mono text-zinc-300 font-medium block">{prod.sku || 'ALMA-SIG'}</span>
                          <span className="text-[10px] text-zinc-500 block">{prod.volume || '50ml'} • {prod.concentration || 'Extrait'}</span>
                        </td>

                        {/* Category */}
                        <td className="py-3 px-4">
                          <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-900 border border-luxury-gold/40 text-luxury-gold">
                            {displayCategory}
                          </span>
                        </td>

                        {/* Regular Price */}
                        <td className="py-3 px-4 font-mono font-medium text-zinc-200">
                          Rs. {Number(prod.regular_price).toLocaleString()}
                        </td>

                        {/* Sale Price */}
                        <td className="py-3 px-4 font-mono">
                          {prod.sale_price ? (
                            <div>
                              <span className="text-amber-400 font-semibold block">
                                Rs. {Number(prod.sale_price).toLocaleString()}
                              </span>
                              <span className="text-[10px] text-green-400 bg-green-950/60 border border-green-800 px-1.5 py-0.2 rounded inline-block mt-0.5">
                                Save Rs. {(Number(prod.regular_price) - Number(prod.sale_price)).toLocaleString()}
                              </span>
                            </div>
                          ) : (
                            <span className="text-zinc-600">—</span>
                          )}
                        </td>

                        {/* Stock & Quick Toggle */}
                        <td className="py-3 px-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <span className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-medium inline-block ${
                                isOutOfStock
                                  ? 'bg-red-950/80 text-red-300 border border-red-800'
                                  : stockQty <= 5
                                  ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                                  : 'bg-green-950/80 text-green-300 border border-green-800'
                              }`}>
                                {isOutOfStock ? 'Sold Out' : `${stockQty} Units`}
                              </span>
                            </div>

                            <button
                              onClick={() => handleToggleStatus(prod)}
                              disabled={togglingId === prod.id}
                              className={`text-[10px] underline cursor-pointer transition-colors block ${
                                isOutOfStock ? 'text-green-400 hover:text-green-300' : 'text-zinc-400 hover:text-zinc-200'
                              }`}
                            >
                              {togglingId === prod.id ? 'Updating...' : (isOutOfStock ? 'Mark In Stock' : 'Mark Out of Stock')}
                            </button>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => openEditModal(prod)}
                            className="px-3.5 py-1.5 bg-luxury-black border border-luxury-gold/50 text-luxury-gold rounded hover:bg-luxury-gold hover:text-black transition-all text-xs font-medium cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setProductToDelete(prod)}
                            className="px-3.5 py-1.5 bg-red-950/40 border border-red-900/60 text-red-300 rounded hover:bg-red-900/80 hover:text-white transition-all text-xs font-medium cursor-pointer"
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

          {/* MOBILE CARDS VIEW (visible on small screens < md) */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {filteredProducts.map((prod) => {
              const displayName = prod.title || prod.name || 'Untitled Fragrance';
              const displayThumbnail = prod.thumbnail || prod.image || 'executive.jpg';
              const displayCategory = prod.categories?.join(', ') || prod.category_names || prod.category_name || 'Signature';
              const stockQty = Number(prod.stock_quantity) || 0;
              const isOutOfStock = prod.stock_status === 'outofstock' || stockQty <= 0;

              return (
                <div key={prod.id} className="bg-luxury-card border border-luxury-border rounded-xl p-4 space-y-3 shadow-md">
                  <div className="flex gap-3">
                    <img
                      src={`/uploads/${displayThumbnail}`}
                      alt={displayName}
                      className="w-16 h-16 object-cover rounded-lg border border-luxury-border bg-black/60 flex-shrink-0"
                      onError={(e) => { e.target.src = '/uploads/executive.jpg'; }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-serif text-base text-white font-semibold truncate">{displayName}</h4>
                        {prod.is_featured && (
                          <span className="text-[10px] text-amber-400 bg-amber-950/60 border border-amber-800 px-1.5 rounded flex-shrink-0">
                            Featured
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-luxury-subtext font-mono block">{prod.sku || 'ALMA-SIG'}</span>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] bg-zinc-900 border border-luxury-gold/40 text-luxury-gold">
                        {displayCategory}
                      </span>
                    </div>
                  </div>

                  {/* Pricing & Stock Row */}
                  <div className="flex items-center justify-between border-t border-luxury-border/60 pt-2 text-xs">
                    <div>
                      <span className="text-zinc-400 text-[10px] block">Price</span>
                      <span className="font-mono font-semibold text-white">Rs. {Number(prod.regular_price).toLocaleString()}</span>
                      {prod.sale_price && (
                        <span className="font-mono text-amber-400 text-[11px] block">
                          Sale: Rs. {Number(prod.sale_price).toLocaleString()}
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-zinc-400 text-[10px] block">Inventory</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium inline-block ${
                        isOutOfStock
                          ? 'bg-red-950 text-red-300 border border-red-800'
                          : stockQty <= 5
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-green-950 text-green-300 border border-green-800'
                      }`}>
                        {isOutOfStock ? 'Sold Out' : `${stockQty} In Stock`}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-luxury-border/60">
                    <button
                      onClick={() => openEditModal(prod)}
                      className="w-full py-2 bg-luxury-black border border-luxury-gold/50 text-luxury-gold rounded text-xs font-medium hover:bg-luxury-gold hover:text-black transition-all cursor-pointer"
                    >
                      Edit Fragrance
                    </button>
                    <button
                      onClick={() => setProductToDelete(prod)}
                      className="w-full py-2 bg-red-950/40 border border-red-900/60 text-red-300 rounded text-xs font-medium hover:bg-red-900 hover:text-white transition-all cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ======================================================== */}
      {/* ADD / EDIT FRAGRANCE MODAL                               */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 md:p-6 overflow-y-auto">
          <div className="bg-[#121212] border border-luxury-gold/40 rounded-2xl max-w-3xl w-full p-6 md:p-8 my-auto space-y-6 shadow-2xl text-left">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-luxury-border pb-4">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-luxury-gold">
                  {editingProduct ? 'Product Modification' : 'New Vault Addition'}
                </span>
                <h2 className="font-serif text-2xl md:text-3xl text-luxury-gold">
                  {editingProduct ? `Edit: ${formData.name}` : 'Add New Fragrance'}
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white text-2xl p-1 leading-none cursor-pointer"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Database Offline Advisory */}
            {isBackendOffline && (
              <div className="p-3.5 bg-amber-950/70 border border-amber-700/80 text-amber-200 text-xs rounded-lg flex items-start gap-2.5">
                <span className="text-base flex-shrink-0">⚠️</span>
                <div className="leading-relaxed">
                  <strong>Database Disconnected:</strong> This frontend is running in static decoupled mode. Changes made here <strong>will not be saved or visible to clients</strong> until your PHP/MySQL backend (e.g. cPanel or Railway) is hosted and connected via <code className="bg-amber-900/80 px-1 py-0.5 rounded font-mono text-[11px] text-white">VITE_API_BASE_URL</code>.
                </div>
              </div>
            )}

            {/* Form Error Banner */}
            {formError && (
              <div className="p-3 bg-red-950/80 border border-red-800 text-red-200 text-xs rounded-lg flex items-center gap-2">
                <span>⚠️</span>
                <span>{formError}</span>
              </div>
            )}

            {/* Navigation Tabs inside Form */}
            <div className="flex border-b border-luxury-border text-xs gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveFormTab('general')}
                className={`pb-2.5 px-3 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeFormTab === 'general'
                    ? 'text-luxury-gold border-b-2 border-luxury-gold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                1. Fragrance Details
              </button>
              <button
                type="button"
                onClick={() => setActiveFormTab('pricing')}
                className={`pb-2.5 px-3 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeFormTab === 'pricing'
                    ? 'text-luxury-gold border-b-2 border-luxury-gold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                2. Pricing &amp; Stock
              </button>
              <button
                type="button"
                onClick={() => setActiveFormTab('media')}
                className={`pb-2.5 px-3 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeFormTab === 'media'
                    ? 'text-luxury-gold border-b-2 border-luxury-gold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                3. Flacon Photography
              </button>
              <button
                type="button"
                onClick={() => setActiveFormTab('notes')}
                className={`pb-2.5 px-3 font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeFormTab === 'notes'
                    ? 'text-luxury-gold border-b-2 border-luxury-gold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                4. Olfactory Pyramid &amp; Story
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs md:text-sm">
              {/* TAB 1: GENERAL DETAILS */}
              {activeFormTab === 'general' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Fragrance Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleNameChange}
                        placeholder="e.g. Imperial Saffron Oud"
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-white focus:border-luxury-gold outline-none"
                      />
                    </div>
                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        URL Slug *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        placeholder="e.g. imperial-saffron-oud-extrait"
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-white focus:border-luxury-gold outline-none font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Primary Collection *
                      </label>
                      <select
                        required
                        value={formData.category_id}
                        onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-white focus:border-luxury-gold outline-none text-xs"
                      >
                        <option value="">Select Collection</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} Collection ({c.description ? c.description.slice(0, 30) + '...' : c.slug})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Concentration
                      </label>
                      <input
                        type="text"
                        value={formData.concentration}
                        onChange={(e) => setFormData({ ...formData, concentration: e.target.value })}
                        placeholder="e.g. Extrait de Parfum"
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-white focus:border-luxury-gold outline-none text-xs"
                      />
                    </div>

                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Volume
                      </label>
                      <input
                        type="text"
                        value={formData.volume}
                        onChange={(e) => setFormData({ ...formData, volume: e.target.value })}
                        placeholder="e.g. 50ml / 1.7 fl oz"
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-white focus:border-luxury-gold outline-none text-xs"
                      />
                    </div>
                  </div>

                  {/* SKU & Featured Checkbox */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center pt-2">
                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        SKU Reference
                      </label>
                      <input
                        type="text"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                        placeholder="e.g. ALMA-IMP-50"
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-white focus:border-luxury-gold outline-none font-mono text-xs"
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-4">
                      <input
                        type="checkbox"
                        id="is_featured_toggle"
                        checked={formData.is_featured}
                        onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                        className="w-4 h-4 accent-luxury-gold rounded cursor-pointer"
                      />
                      <label htmlFor="is_featured_toggle" className="text-xs text-white cursor-pointer select-none">
                        <span className="font-semibold text-luxury-gold">Featured Signature:</span> Highlight on Homepage &amp; Top Showcase
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PRICING & INVENTORY */}
              {activeFormTab === 'pricing' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Regular Price (PKR) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-mono text-xs">Rs.</span>
                        <input
                          type="number"
                          step="1"
                          required
                          value={formData.regular_price}
                          onChange={(e) => setFormData({ ...formData, regular_price: e.target.value })}
                          placeholder="9500"
                          className="w-full bg-luxury-black border border-luxury-border rounded-lg pl-10 pr-3 py-2.5 text-white focus:border-luxury-gold outline-none font-mono text-sm"
                        />
                      </div>
                      <span className="text-[10px] text-zinc-500 mt-1 block">Full retail price for clients</span>
                    </div>

                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Sale / Promotional Price (PKR)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400 font-mono text-xs">Rs.</span>
                        <input
                          type="number"
                          step="1"
                          value={formData.sale_price}
                          onChange={(e) => setFormData({ ...formData, sale_price: e.target.value })}
                          placeholder="Leave blank for regular price"
                          className="w-full bg-luxury-black border border-luxury-border rounded-lg pl-10 pr-3 py-2.5 text-white focus:border-luxury-gold outline-none font-mono text-sm"
                        />
                      </div>
                      <span className="text-[10px] text-zinc-500 mt-1 block">
                        If set, shows strikethrough discount on storefront
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-luxury-border/60">
                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Stock Quantity *
                      </label>
                      <input
                        type="number"
                        required
                        value={formData.stock_quantity}
                        onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                        placeholder="50"
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-white focus:border-luxury-gold outline-none font-mono text-sm"
                      />
                      <span className="text-[10px] text-zinc-500 mt-1 block">Physical units available in storage</span>
                    </div>

                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Catalog Availability Status
                      </label>
                      <select
                        value={formData.stock_status}
                        onChange={(e) => setFormData({ ...formData, stock_status: e.target.value })}
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-white focus:border-luxury-gold outline-none text-xs"
                      >
                        <option value="instock">In Stock (Available for Purchase)</option>
                        <option value="outofstock">Out of Stock (Mark Sold Out on Storefront)</option>
                      </select>
                      <span className="text-[10px] text-zinc-500 mt-1 block">Directly controls customer checkout eligibility</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: FLACON PHOTOGRAPHY & UPLOAD */}
              {activeFormTab === 'media' && (
                <div className="space-y-4 animate-fadeIn">
                  {/* Selector Toggle */}
                  <div className="flex gap-2 border-b border-luxury-border/60 pb-3">
                    <button
                      type="button"
                      onClick={() => setUploadMode('preset')}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                        uploadMode === 'preset'
                          ? 'bg-luxury-gold text-black font-semibold'
                          : 'bg-luxury-black border border-luxury-border text-zinc-400'
                      }`}
                    >
                      Select From Master Flacons
                    </button>
                    <button
                      type="button"
                      onClick={() => setUploadMode('upload')}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                        uploadMode === 'upload'
                          ? 'bg-luxury-gold text-black font-semibold'
                          : 'bg-luxury-black border border-luxury-border text-zinc-400'
                      }`}
                    >
                      Upload New Custom Photo
                    </button>
                  </div>

                  {uploadMode === 'preset' ? (
                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-2 text-[11px] font-semibold">
                        Choose From Alma Signature Master Flacons
                      </label>
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 max-h-56 overflow-y-auto p-1">
                        {presetFlacons.map((flacon) => (
                          <div
                            key={flacon.value}
                            onClick={() => {
                              setFormData({ ...formData, image: flacon.value });
                              setImagePreviewUrl(`/uploads/${flacon.value}`);
                            }}
                            className={`p-2 rounded-xl border cursor-pointer text-center transition-all ${
                              formData.image === flacon.value
                                ? 'border-luxury-gold bg-luxury-gold/10 ring-1 ring-luxury-gold'
                                : 'border-luxury-border bg-luxury-black hover:border-zinc-500'
                            }`}
                          >
                            <img
                              src={`/uploads/${flacon.value}`}
                              alt={flacon.name}
                              className="w-16 h-16 object-cover mx-auto rounded shadow-sm"
                            />
                            <span className="font-serif text-white text-[11px] block mt-1 font-semibold truncate">
                              {flacon.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Upload Flacon Image (JPG, PNG, WebP up to 5MB)
                      </label>
                      
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-luxury-gold/40 hover:border-luxury-gold rounded-xl p-6 text-center cursor-pointer bg-luxury-black/40 transition-colors"
                      >
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileUpload}
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                        />
                        <div className="space-y-1">
                          <span className="text-3xl block">📸</span>
                          <span className="text-xs text-luxury-gold font-semibold block">
                            {uploadingImage ? 'Uploading image to boutique server...' : 'Click or Drag & Drop to upload bottle photo'}
                          </span>
                          <span className="text-[10px] text-zinc-400 block">
                            High-resolution portrait photographs recommended. Max size 5MB.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Live Preview Box */}
                  <div className="bg-luxury-black border border-luxury-border rounded-xl p-3 flex items-center gap-4">
                    <img
                      src={imagePreviewUrl || `/uploads/${formData.image || 'executive.jpg'}`}
                      alt="Flacon Preview"
                      className="w-16 h-16 object-cover rounded-lg border border-luxury-gold/50 shadow"
                      onError={(e) => { e.target.src = '/uploads/executive.jpg'; }}
                    />
                    <div>
                      <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">Selected Asset</span>
                      <span className="font-mono text-xs text-white block">{formData.image || 'executive.jpg'}</span>
                      <span className="text-[11px] text-green-400 block mt-0.5">✓ Ready for customer showcase</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: OLFACTORY PYRAMID & STORY */}
              {activeFormTab === 'notes' && (
                <div className="space-y-4 animate-fadeIn">
                  {/* Olfactory Pyramid 3 Columns */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Top Notes (Opening Sillage)
                      </label>
                      <input
                        type="text"
                        value={formData.top_notes}
                        onChange={(e) => setFormData({ ...formData, top_notes: e.target.value })}
                        placeholder="e.g. Calabrian Bergamot, Pink Pepper"
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2 text-white focus:border-luxury-gold outline-none text-xs"
                      />
                    </div>
                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Heart Notes (Bouquet Core)
                      </label>
                      <input
                        type="text"
                        value={formData.heart_notes}
                        onChange={(e) => setFormData({ ...formData, heart_notes: e.target.value })}
                        placeholder="e.g. Bulgarian Rose, Smoked Amber"
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2 text-white focus:border-luxury-gold outline-none text-xs"
                      />
                    </div>
                    <div>
                      <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                        Base Notes (Lasting Resonance)
                      </label>
                      <input
                        type="text"
                        value={formData.base_notes}
                        onChange={(e) => setFormData({ ...formData, base_notes: e.target.value })}
                        placeholder="e.g. Cambodian Oud, White Musk"
                        className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2 text-white focus:border-luxury-gold outline-none text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                      Short Subtitle (Displayed on Catalog Cards)
                    </label>
                    <input
                      type="text"
                      value={formData.short_description}
                      onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                      placeholder="e.g. Smoked cardamom, rich tobacco, and precious aged agarwood."
                      className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-white focus:border-luxury-gold outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="block uppercase tracking-wider text-luxury-gold mb-1 text-[11px] font-semibold">
                      Full Artisanal Story &amp; Description
                    </label>
                    <textarea
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Storytelling detailing inspiration, extraction technique, and aromatic sillage..."
                      className="w-full bg-luxury-black border border-luxury-border rounded-lg px-3 py-2.5 text-white focus:border-luxury-gold outline-none text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Form Actions Footer */}
              <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-4 border-t border-luxury-border">
                <div className="flex gap-2 w-full sm:w-auto">
                  {activeFormTab !== 'general' && (
                    <button
                      type="button"
                      onClick={() => {
                        const tabs = ['general', 'pricing', 'media', 'notes'];
                        const curr = tabs.indexOf(activeFormTab);
                        if (curr > 0) setActiveFormTab(tabs[curr - 1]);
                      }}
                      className="px-3 py-2 border border-luxury-border text-zinc-300 rounded-lg hover:text-white text-xs cursor-pointer"
                    >
                      ← Previous
                    </button>
                  )}
                  {activeFormTab !== 'notes' && (
                    <button
                      type="button"
                      onClick={() => {
                        const tabs = ['general', 'pricing', 'media', 'notes'];
                        const curr = tabs.indexOf(activeFormTab);
                        if (curr < tabs.length - 1) setActiveFormTab(tabs[curr + 1]);
                      }}
                      className="px-3 py-2 border border-luxury-gold/50 text-luxury-gold rounded-lg hover:bg-luxury-gold/10 text-xs cursor-pointer"
                    >
                      Next Step →
                    </button>
                  )}
                </div>

                <div className="flex gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-luxury-border text-zinc-400 rounded-lg hover:text-white text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2 bg-gradient-to-r from-luxury-gold to-yellow-600 text-luxury-black font-semibold rounded-lg hover:from-luxury-gold-light hover:to-yellow-400 disabled:opacity-50 transition-all shadow-lg active:scale-95 text-xs font-serif cursor-pointer"
                  >
                    {saving ? 'Saving...' : (editingProduct ? 'Save Changes' : 'Publish Fragrance')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DELETE CONFIRMATION MODAL                                */}
      {/* ======================================================== */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-red-900/60 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl text-left">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-red-950 border border-red-800 text-red-400 flex items-center justify-center text-xl flex-shrink-0">
                ⚠️
              </span>
              <div>
                <h3 className="font-serif text-lg text-white font-semibold">Delete Fragrance</h3>
                <p className="text-zinc-400 text-xs">Permanent catalog action</p>
              </div>
            </div>

            <div className="p-3 bg-zinc-900/80 rounded-lg border border-zinc-800 flex items-center gap-3">
              <img
                src={`/uploads/${productToDelete.thumbnail || productToDelete.image || 'executive.jpg'}`}
                alt={productToDelete.title}
                className="w-12 h-12 object-cover rounded border border-zinc-700 flex-shrink-0"
                onError={(e) => { e.target.src = '/uploads/executive.jpg'; }}
              />
              <div>
                <span className="font-serif text-sm text-white font-semibold block">{productToDelete.title || productToDelete.name}</span>
                <span className="font-mono text-[11px] text-zinc-400 block">{productToDelete.sku || 'ALMA-SIG'} • Rs. {Number(productToDelete.regular_price).toLocaleString()}</span>
              </div>
            </div>

            <p className="text-zinc-300 text-xs leading-relaxed">
              Are you certain you wish to permanently delete <strong className="text-white font-serif">{productToDelete.title || productToDelete.name}</strong> from your active boutique catalog?
              <br /><br />
              <span className="text-zinc-400 italic">Existing customer order history and accounting records will not be deleted.</span>
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 border border-zinc-700 text-zinc-300 rounded-lg text-xs hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg text-xs transition-colors shadow-lg cursor-pointer disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete Fragrance'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
