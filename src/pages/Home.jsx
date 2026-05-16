import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../db';
import { Plus, Package, ChevronRight } from 'lucide-react';
import CategoryModal from '../components/CategoryModal';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const categories = useLiveQuery(() => db.categories.toArray());

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary-950">Categorías</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-cta-500 hover:bg-cta-600 text-white font-medium py-2.5 px-4 rounded-xl flex items-center gap-2 transition-colors duration-200 shadow-sm cursor-pointer"
        >
          <Plus size={20} />
          <span>Nueva Categoría</span>
        </button>
      </div>

      {!categories ? (
        <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-primary-100 shadow-sm">
          <div className="w-16 h-16 bg-primary-50 text-primary-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package size={32} />
          </div>
          <h3 className="text-lg font-semibold text-primary-900 mb-2">No hay categorías</h3>
          <p className="text-primary-600 mb-6 max-w-sm mx-auto">Aún no has creado ninguna categoría. Empieza creando una para organizar tu inventario.</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-cta-500 font-medium hover:text-cta-600 cursor-pointer"
          >
            + Crear mi primera categoría
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.id}`}
              className="bg-white p-5 rounded-2xl border border-primary-100 shadow-sm hover:shadow-md hover:border-primary-300 transition-all duration-200 group flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600 group-hover:bg-primary-100 transition-colors duration-200">
                  <Package size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-primary-900">{cat.name}</h3>
                  {/* Podríamos contar los ítems aquí en el futuro */}
                </div>
              </div>
              <div className="text-primary-300 group-hover:text-primary-600 transition-colors duration-200">
                <ChevronRight size={24} />
              </div>
            </Link>
          ))}
        </div>
      )}

      {isModalOpen && <CategoryModal onClose={() => setIsModalOpen(false)} />}
    </div>
  );
}
