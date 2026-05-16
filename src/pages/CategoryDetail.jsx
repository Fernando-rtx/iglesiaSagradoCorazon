import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { ArrowLeft, Plus, Box, Edit2, Trash2 } from 'lucide-react';
import ItemModal from '../components/ItemModal';

export default function CategoryDetail() {
  const { id } = useParams();
  const categoryId = parseInt(id, 10);
  const navigate = useNavigate();
  
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const category = useLiveQuery(() => db.categories.get(categoryId), [categoryId]);
  const items = useLiveQuery(() => db.items.where({ categoryId }).toArray(), [categoryId]);

  if (category === undefined) return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  if (category === null) return <div className="text-center p-8 text-primary-600">Categoría no encontrada</div>;

  const handleDeleteCategory = async () => {
    if (window.confirm(`¿Estás seguro de eliminar la categoría "${category.name}" y todos sus artículos? Esta acción no se puede deshacer.`)) {
      await db.transaction('rw', db.categories, db.items, async () => {
        await db.items.where({ categoryId }).delete();
        await db.categories.delete(categoryId);
      });
      navigate('/');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (window.confirm('¿Eliminar este artículo?')) {
      await db.items.delete(itemId);
    }
  };

  const updateQuantity = async (itemId, currentQty, delta) => {
    const newQty = Math.max(0, currentQty + delta);
    await db.items.update(itemId, { quantity: newQty });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="p-2 -ml-2 text-primary-500 hover:text-primary-900 hover:bg-primary-50 rounded-full transition-colors cursor-pointer">
            <ArrowLeft size={24} />
          </Link>
          <h2 className="text-2xl font-bold text-primary-950">{category.name}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleDeleteCategory} className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors cursor-pointer" title="Eliminar Categoría">
            <Trash2 size={20} />
          </button>
          <button
            onClick={() => { setEditingItem(null); setIsItemModalOpen(true); }}
            className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-xl flex items-center gap-2 transition-colors duration-200 shadow-sm cursor-pointer"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">Nuevo Artículo</span>
          </button>
        </div>
      </div>

      {!items ? (
        <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-primary-100 shadow-sm">
          <div className="w-16 h-16 bg-primary-50 text-primary-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Box size={32} />
          </div>
          <h3 className="text-lg font-semibold text-primary-900 mb-2">Categoría vacía</h3>
          <p className="text-primary-600 mb-6 max-w-sm mx-auto">Agrega artículos a esta categoría para llevar el control.</p>
          <button
            onClick={() => { setEditingItem(null); setIsItemModalOpen(true); }}
            className="text-primary-600 font-medium hover:text-primary-800 cursor-pointer"
          >
            + Agregar artículo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {items.map((item) => (
            <div key={item.id} className="bg-white p-4 sm:p-5 rounded-2xl border border-primary-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex gap-4 flex-1 min-w-0">
                {/* Miniatura de la foto */}
                {item.photo ? (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden flex-shrink-0 border border-primary-100 bg-primary-50">
                    <img src={item.photo} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex-shrink-0 border border-primary-100 bg-primary-50 flex items-center justify-center text-primary-300">
                    <Box size={24} />
                  </div>
                )}
                
                <div className="flex-1 min-w-0 py-1">
                  <div className="flex items-start justify-between sm:justify-start gap-4">
                    <h3 className="font-semibold text-lg text-primary-950 truncate leading-tight">{item.name}</h3>
                    <div className="flex items-center gap-2 sm:hidden">
                      <button onClick={() => updateQuantity(item.id, item.quantity, -1)} className="w-8 h-8 flex items-center justify-center bg-primary-50 text-primary-700 rounded-full hover:bg-primary-100 disabled:opacity-50 cursor-pointer" disabled={item.quantity === 0}>-</button>
                      <span className="font-bold w-6 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity, 1)} className="w-8 h-8 flex items-center justify-center bg-primary-50 text-primary-700 rounded-full hover:bg-primary-100 cursor-pointer">+</button>
                    </div>
                  </div>
                  {item.description && <p className="text-sm text-primary-600 mt-1 line-clamp-2">{item.description}</p>}
                  
                  {/* Campos dinámicos */}
                  {category.customFields && category.customFields.length > 0 && item.dynamicData && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {category.customFields.map(field => (
                        item.dynamicData[field.name] ? (
                          <span key={field.name} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700 border border-primary-100">
                            <span className="opacity-75 mr-1">{field.name}:</span> {item.dynamicData[field.name]}
                          </span>
                        ) : null
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between sm:justify-end gap-6 border-t border-primary-50 pt-4 sm:border-0 sm:pt-0">
                <div className="hidden sm:flex items-center gap-3 bg-primary-50/50 p-1 rounded-full border border-primary-100">
                  <button onClick={() => updateQuantity(item.id, item.quantity, -1)} className="w-8 h-8 flex items-center justify-center bg-white text-primary-700 rounded-full shadow-sm hover:text-primary-900 disabled:opacity-50 cursor-pointer" disabled={item.quantity === 0}>-</button>
                  <span className="font-bold text-lg w-8 text-center text-primary-900">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity, 1)} className="w-8 h-8 flex items-center justify-center bg-white text-primary-700 rounded-full shadow-sm hover:text-primary-900 cursor-pointer">+</button>
                </div>
                
                <div className="flex items-center gap-2">
                  <button onClick={() => { setEditingItem(item); setIsItemModalOpen(true); }} className="p-2 text-primary-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors cursor-pointer">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDeleteItem(item.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isItemModalOpen && (
        <ItemModal 
          category={category} 
          existingItem={editingItem} 
          onClose={() => { setIsItemModalOpen(false); setEditingItem(null); }} 
        />
      )}
    </div>
  );
}
