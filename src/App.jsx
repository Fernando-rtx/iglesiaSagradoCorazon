import { useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { requestPersistentStorage } from './db';
import Home from './pages/Home';
import CategoryDetail from './pages/CategoryDetail';
import Settings from './pages/Settings';
import { Church, Settings as SettingsIcon } from 'lucide-react';

function App() {
  const [persisted, setPersisted] = useState(false);

  useEffect(() => {
    requestPersistentStorage().then(setPersisted);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-bg-base text-primary-950">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-primary-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-600 group-hover:text-white transition-colors duration-200">
              <Church size={24} />
            </div>
            <div>
              <h1 className="font-semibold text-lg leading-tight">Sagrado Corazón</h1>
              <p className="text-xs text-primary-600 font-medium">Inventario</p>
            </div>
          </Link>
          <Link to="/settings" className="p-2 text-primary-600 hover:bg-primary-50 rounded-full transition-colors duration-200">
            <SettingsIcon size={24} />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 pb-24">
        {!persisted && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-800 text-sm flex gap-2 items-start">
            <span className="font-bold">⚠️ Atención:</span>
            <span>El almacenamiento de tu navegador no es persistente. Si borras los datos de navegación, podrías perder tu inventario. Ve a Ajustes para exportar respaldos regularmente.</span>
          </div>
        )}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:id" element={<CategoryDetail />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
