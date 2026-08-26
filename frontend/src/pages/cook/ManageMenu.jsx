import { useState, useEffect } from 'react';
import { menuAPI, aiAPI } from '../../services/api';
import { Spinner, EmptyState, Modal } from '../../components/common/index.jsx';
import toast from 'react-hot-toast';

const EMPTY_FORM = { name: '', description: '', price: '', category: 'lunch', cuisine: '', isVeg: true, calories: '', protein: '', ingredients: '', tags: '', isAvailable: true };

const CATEGORIES = ['breakfast', 'lunch', 'dinner', 'snack', 'special'];

export default function ManageMenu() {
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [saving, setSaving]     = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => { fetchMenu(); }, []);

  const fetchMenu = () => {
    setLoading(true);
    menuAPI.getMy()
      .then(r => setItems(r.data.items || []))
      .catch(() => toast.error('Failed to load menu'))
      .finally(() => setLoading(false));
  };

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (item) => {
    setEditing(item._id);
    setForm({
      name: item.name, description: item.description, price: item.price,
      category: item.category, cuisine: item.cuisine, isVeg: item.isVeg,
      calories: item.calories || '', protein: item.protein || '',
      ingredients: item.ingredients?.join(', ') || '',
      tags: item.tags?.join(', ') || '',
      isAvailable: item.isAvailable,
    });
    setModal(true);
  };

  const set = (k) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(p => ({ ...p, [k]: val }));
  };

  const generateDescription = async () => {
    if (!form.name) { toast.error('Enter a dish name first'); return; }
    setAiLoading(true);
    try {
      const res = await aiAPI.generateDesc({
        dishName: form.name,
        ingredients: form.ingredients ? form.ingredients.split(',').map(s => s.trim()) : [],
        cuisine: form.cuisine,
        isVeg: form.isVeg,
      });
      setForm(p => ({ ...p, description: res.data.description }));
      toast.success('AI description generated!');
    } catch { toast.error('AI unavailable. Enter description manually.'); }
    finally { setAiLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) { toast.error('Name and price are required'); return; }
    setSaving(true);
    const payload = {
      ...form,
      price: Number(form.price),
      calories: Number(form.calories) || 0,
      protein: Number(form.protein) || 0,
      ingredients: form.ingredients ? form.ingredients.split(',').map(s => s.trim()).filter(Boolean) : [],
      tags: form.tags ? form.tags.split(',').map(s => s.trim()).filter(Boolean) : [],
    };
    try {
      if (editing) {
        const res = await menuAPI.update(editing, payload);
        setItems(p => p.map(i => i._id === editing ? res.data.item : i));
        toast.success('Menu item updated!');
      } else {
        const res = await menuAPI.add(payload);
        setItems(p => [...p, res.data.item]);
        toast.success('Menu item added!');
      }
      setModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this menu item?')) return;
    try {
      await menuAPI.delete(id);
      setItems(p => p.filter(i => i._id !== id));
      toast.success('Item deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const toggleAvail = async (item) => {
    try {
      const res = await menuAPI.update(item._id, { isAvailable: !item.isAvailable });
      setItems(p => p.map(i => i._id === item._id ? res.data.item : i));
      toast.success(`Item marked as ${res.data.item.isAvailable ? 'available' : 'unavailable'}`);
    } catch { toast.error('Failed to update'); }
  };

  const catColors = { breakfast: 'bg-amber-100 text-amber-800', lunch: 'bg-blue-100 text-blue-800', dinner: 'bg-purple-100 text-purple-800', snack: 'bg-green-100 text-green-800', special: 'bg-red-100 text-red-800' };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-brown">Manage Menu</h1>
          <p className="text-gray-500 mt-1">{items.length} items · Use AI to auto-generate descriptions</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          + Add Menu Item
        </button>
      </div>

      {/* Content */}
      {loading ? <Spinner center /> : items.length === 0 ? (
        <EmptyState icon="🍽" title="No menu items yet" subtitle="Add your first dish to start receiving orders!" action={<button onClick={openAdd} className="btn-primary py-2.5 px-6 text-sm">Add First Item</button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map(item => (
            <div key={item._id} className={`card overflow-hidden transition-all ${!item.isAvailable ? 'opacity-60' : ''}`}>
              {/* Image */}
              <div className="relative h-44 bg-gray-100">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl text-gray-200">🍽</div>
                )}
                {/* Veg indicator */}
                <div className={`absolute top-3 left-3 w-5 h-5 rounded border-2 flex items-center justify-center bg-white ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                  <div className={`w-2.5 h-2.5 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                </div>
                {/* Category badge */}
                <span className={`absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full capitalize ${catColors[item.category] || 'bg-gray-100 text-gray-600'}`}>{item.category}</span>
              </div>
              {/* Body */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-serif font-bold text-brown text-base leading-tight">{item.name}</h3>
                  <span className="text-saffron font-bold text-lg ml-2 flex-shrink-0">₹{item.price}</span>
                </div>
                {item.description && <p className="text-gray-500 text-xs line-clamp-2 mb-3">{item.description}</p>}
                {/* Nutrition */}
                {(item.calories > 0 || item.protein > 0) && (
                  <div className="flex gap-3 text-xs text-gray-400 mb-3">
                    {item.calories > 0 && <span>🔥 {item.calories} kcal</span>}
                    {item.protein > 0 && <span>💪 {item.protein}g protein</span>}
                  </div>
                )}
                {/* Actions */}
                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => toggleAvail(item)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-semibold border-2 transition-all ${item.isAvailable ? 'border-hgreen text-hgreen hover:bg-hgreen-pale' : 'border-gray-300 text-gray-400 hover:border-saffron hover:text-saffron'}`}
                  >
                    {item.isAvailable ? '✓ Available' : '✕ Unavailable'}
                  </button>
                  <button onClick={() => openEdit(item)} className="px-3 py-1.5 border-2 border-gray-200 rounded-xl text-xs font-semibold text-gray-600 hover:border-saffron hover:text-saffron transition-all">Edit</button>
                  <button onClick={() => handleDelete(item._id)} className="px-3 py-1.5 border-2 border-red-200 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-50 transition-all">Del</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Menu Item' : 'Add Menu Item'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name + Price */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="label">Dish Name *</label>
              <input className="input" placeholder="e.g. Dal Makhani + 3 Rotis" value={form.name} onChange={set('name')} required />
            </div>
            <div>
              <label className="label">Price (₹) *</label>
              <input type="number" className="input" placeholder="90" value={form.price} onChange={set('price')} min="0" required />
            </div>
          </div>

          {/* Description + AI button */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="label mb-0">Description</label>
              <button type="button" onClick={generateDescription} disabled={aiLoading} className="text-xs text-saffron font-semibold flex items-center gap-1 hover:underline disabled:opacity-50">
                {aiLoading ? <><span className="w-3 h-3 border border-saffron border-t-transparent rounded-full animate-spin" /> Generating...</> : '✨ AI Generate'}
              </button>
            </div>
            <textarea className="input resize-none" rows={3} placeholder="Describe your dish (or use AI to generate)..." value={form.description} onChange={set('description')} />
          </div>

          {/* Category + Cuisine + Veg */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={set('category')}>
                {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Cuisine</label>
              <input className="input" placeholder="South Indian" value={form.cuisine} onChange={set('cuisine')} />
            </div>
            <div className="flex flex-col justify-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" checked={form.isVeg} onChange={set('isVeg')} className="w-4 h-4 accent-green-600" />
                <span className="text-sm font-semibold text-gray-700">Vegetarian</span>
              </label>
            </div>
          </div>

          {/* Nutrition */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Calories (kcal)</label>
              <input type="number" className="input" placeholder="400" value={form.calories} onChange={set('calories')} min="0" />
            </div>
            <div>
              <label className="label">Protein (g)</label>
              <input type="number" className="input" placeholder="15" value={form.protein} onChange={set('protein')} min="0" />
            </div>
          </div>

          {/* Ingredients + Tags */}
          <div>
            <label className="label">Ingredients (comma separated)</label>
            <input className="input" placeholder="Rice, Lentils, Ghee, Curry leaves..." value={form.ingredients} onChange={set('ingredients')} />
          </div>
          <div>
            <label className="label">Tags (comma separated)</label>
            <input className="input" placeholder="Healthy, High protein, Low calorie..." value={form.tags} onChange={set('tags')} />
          </div>

          {/* Availability */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isAvailable} onChange={set('isAvailable')} className="w-4 h-4 accent-saffron" />
            <span className="text-sm font-semibold text-gray-700">Available for ordering</span>
          </label>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-ghost flex-1 py-2.5">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 py-2.5 disabled:opacity-60">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Item'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
