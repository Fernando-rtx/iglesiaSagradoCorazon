import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { db } from '../db';

export default function CategoryModal({ onClose }) {
  const [name, setName] = useState('');
  const [customFields, setCustomFields] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addField = () => {
    setCustomFields([...customFields, { name: '', type: 'text', id: Date.now() }]);
  };

  const removeField = (id) => {
    setCustomFields(customFields.filter(f => f.id !== id));
  };

  const updateField = (id, key, value) => {
    setCustomFields(customFields.map(f => f.id === id ? { ...f, [key]: value } : f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setIsSubmitting(true);
    try {
      // Filtrar campos vacíos y quitar el id temporal
      const cleanFields = customFields
        .filter(f => f.name.trim() !== '')
        .map(({ name, type }) => ({ name: name.trim(), type }));
        
      await db.categories.add({
        name: name.trim(),
        icon: 'package',
        customFields: cleanFields
      });
      onClose();
    } catch (error) {
      console.error('Error adding category:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-950/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-xl animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-primary-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-primary-950">Nueva Categoría</h3>
          <button onClick={onClose} className="p-2 text-primary-400 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-semibold text-primary-900 mb-2">Nombre de la Categoría</label>
              <input
                id="name"
                type="text"
                autoFocus
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-primary-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                placeholder="Ej. Sillas, Libros, Equipos de Sonido..."
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold text-primary-900">Campos Personalizados (Opcional)</label>
                <button type="button" onClick={addField} className="text-cta-500 text-sm font-medium hover:text-cta-600 flex items-center gap-1 cursor-pointer">
                  <Plus size={16} /> Añadir
                </button>
              </div>
              <p className="text-xs text-primary-500 mb-3 leading-relaxed">
                Además de Nombre y Cantidad, ¿qué otra información deseas guardar para los artículos de esta categoría?
              </p>
              
              {customFields.length > 0 && (
                <div className="space-y-3">
                  {customFields.map((field) => (
                    <div key={field.id} className="flex gap-2 items-start">
                      <div className="flex-1">
                        <input
                          type="text"
                          required
                          value={field.name}
                          onChange={(e) => updateField(field.id, 'name', e.target.value)}
                          placeholder="Nombre del campo (Ej. Marca)"
                          className="w-full px-3 py-2 rounded-lg border border-primary-200 focus:border-primary-500 outline-none text-sm"
                        />
                      </div>
                      <div className="w-1/3">
                        <select
                          value={field.type}
                          onChange={(e) => updateField(field.id, 'type', e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-primary-200 focus:border-primary-500 outline-none text-sm bg-white"
                        >
                          <option value="text">Texto</option>
                          <option value="number">Número</option>
                        </select>
                      </div>
                      <button type="button" onClick={() => removeField(field.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-8">
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="w-full bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl transition-colors cursor-pointer"
            >
              {isSubmitting ? 'Guardando...' : 'Guardar Categoría'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
