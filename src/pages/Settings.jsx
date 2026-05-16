import { useState, useRef } from 'react';
import { ArrowLeft, Download, Upload, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { exportDatabase, importDatabase } from '../db';

export default function Settings() {
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const fileInputRef = useRef(null);

  const handleExport = async () => {
    try {
      await exportDatabase();
    } catch (error) {
      console.error('Error al exportar:', error);
      alert('Hubo un error al exportar la base de datos.');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (window.confirm('⚠️ ADVERTENCIA: Importar un respaldo sobrescribirá todos los datos actuales. ¿Estás completamente seguro de continuar?')) {
      setIsImporting(true);
      setImportStatus(null);
      
      const reader = new FileReader();
      reader.onload = async (event) => {
        const success = await importDatabase(event.target.result);
        setImportStatus(success ? 'success' : 'error');
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      reader.readAsText(file);
    } else {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link to="/" className="p-2 -ml-2 text-primary-500 hover:text-primary-900 hover:bg-primary-50 rounded-full transition-colors cursor-pointer">
          <ArrowLeft size={24} />
        </Link>
        <h2 className="text-2xl font-bold text-primary-950">Ajustes y Seguridad</h2>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-primary-100 shadow-sm space-y-8">
        
        {/* Sección de Respaldo */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center">
              <ShieldAlert size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-primary-950">Respaldo de Datos</h3>
              <p className="text-sm text-primary-600">Evita la pérdida de información</p>
            </div>
          </div>
          
          <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 mb-6 text-sm text-primary-800 leading-relaxed">
            Todos los datos de esta aplicación se guardan únicamente en la memoria local de tu navegador. 
            Si limpias el historial o la caché, <strong className="font-bold">perderás todo el inventario</strong>. 
            Es altamente recomendable exportar una copia de seguridad regularmente.
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <button
              onClick={handleExport}
              className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 border-primary-200 hover:border-primary-500 hover:bg-primary-50 transition-all cursor-pointer group"
            >
              <Download size={32} className="text-primary-400 group-hover:text-primary-600 transition-colors" />
              <div className="text-center">
                <div className="font-bold text-primary-900">Exportar Respaldo</div>
                <div className="text-xs text-primary-500 mt-1">Descarga un archivo .json</div>
              </div>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl border-2 border-primary-200 hover:border-cta-500 hover:bg-orange-50 transition-all cursor-pointer group disabled:opacity-50"
            >
              <Upload size={32} className="text-primary-400 group-hover:text-cta-500 transition-colors" />
              <div className="text-center">
                <div className="font-bold text-primary-900">Importar Respaldo</div>
                <div className="text-xs text-primary-500 mt-1">Restaura desde un .json</div>
              </div>
            </button>
            <input
              type="file"
              accept=".json"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
            />
          </div>

          {importStatus === 'success' && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 text-green-800 rounded-xl text-sm flex items-center gap-2">
              <CheckCircle2 size={18} className="text-green-600" />
              Base de datos restaurada correctamente.
            </div>
          )}
          {importStatus === 'error' && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm flex items-center gap-2">
              <ShieldAlert size={18} className="text-red-600" />
              El archivo seleccionado no es válido o está corrupto.
            </div>
          )}
        </section>

        {/* Sección Acerca de */}
        <section className="pt-6 border-t border-primary-100">
          <h3 className="text-sm font-bold text-primary-900 uppercase tracking-wider mb-4">Acerca de la App</h3>
          <ul className="text-sm text-primary-600 space-y-2">
            <li><strong className="font-medium text-primary-900">Versión:</strong> 1.0.0</li>
            <li><strong className="font-medium text-primary-900">Almacenamiento:</strong> Local (IndexedDB)</li>
            <li><strong className="font-medium text-primary-900">Diseñado para:</strong> Iglesia Sagrado Corazón de Jesús</li>
          </ul>
        </section>

      </div>
    </div>
  );
}
