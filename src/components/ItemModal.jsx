import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { db } from '../db';

export default function ItemModal({ category, existingItem, onClose }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [description, setDescription] = useState('');
  const [dynamicData, setDynamicData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = !!existingItem;

  useEffect(() => {
    if (isEditing) {
      setName(existingItem.name || '');
      setQuantity(existingItem.quantity || 0);
      setDescription(existingItem.description || '');
      setDynamicData(existingItem.dynamicData || {});
    }
  }, [existingItem, isEditing]);

  const handleDynamicChange = (fieldName, value) => {
    setDynamicData(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setIsSubmitting(true);
    try {
      const itemData = {
        categoryId: category.id,
        name: name.trim(),
        quantity: parseInt(quantity, 10) || 0,
        description: description.trim(),
        dynamicData
      };

      if (isEditing) {
        await db.items.update(existingItem.id, itemData);
      } else {
        await db.items.add(itemData);
      }
      onClose();
    } catch (error) {
      console.error('Error saving item:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-950/40 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-xl animate-in fade-in zoom-in-95 duration-200 my-8">
        <div className="px-6 py-4 border-b border-primary-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <h3 className="text-xl font-bold text-primary-950">
            {isEditing ? 'Editar Artículo' : 'Nuevo Artículo'}
          </h3>
          <button onClick={onClose} className="p-2 text-primary-400 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            {/* Campos Fijos */}
            <div>
              <label className="block text-sm font-semibold text-primary-900 mb-1.5">Nombre del Artículo</label>
              <input
                type="text"
                autoFocus
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-primary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                placeholder="Ej. Silla plegable, Biblia..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-primary-900 mb-1.5">Cantidad Inicial</label>
              <input
                type="number"
                min="0"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-primary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-primary-900 mb-1.5">Descripción / Notas (Opcional)</label>
              <textarea
                rows="2"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-primary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all resize-none"
                placeholder="Detalles sobre el estado, ubicación..."
              ></textarea>
            </div>

            {/* Campos Dinámicos */}
            {category.customFields && category.customFields.length > 0 && (
              <div className="pt-4 mt-2 border-t border-primary-100">
                <h4 className="text-sm font-bold text-primary-800 mb-3 uppercase tracking-wider">Detalles Específicos</h4>
                <div className="space-y-4">
                  {category.customFields.map(field => (
                    <div key={field.name}>
                      <label className="block text-sm font-semibold text-primary-900 mb-1.5">{field.name}</label>
                      <input
                        type={field.type === 'number' ? 'number' : 'text'}
                        value={dynamicData[field.name] || ''}
                        onChange={(e) => handleDynamicChange(field.name, e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg border border-primary-200 focus:border-primary-500 outline-none transition-all bg-primary-50/50"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8">
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl transition-colors shadow-sm cursor-pointer"
            >
              {isSubmitting ? 'Guardando...' : (isEditing ? 'Actualizar Artículo' : 'Guardar Artículo')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
