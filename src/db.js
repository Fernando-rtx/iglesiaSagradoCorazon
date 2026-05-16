import Dexie from 'dexie';

export const db = new Dexie('InventarioSagradoCorazon');

db.version(1).stores({
  categories: '++id, name', // id is auto-incremented, name is indexed
  items: '++id, categoryId, name', // id is auto-incremented, categoryId and name are indexed
});

export const exportDatabase = async () => {
  const categories = await db.categories.toArray();
  const items = await db.items.toArray();
  
  const backup = {
    categories,
    items,
    timestamp: new Date().toISOString()
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup_inventario_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  
  URL.revokeObjectURL(url);
};

export const importDatabase = async (jsonString) => {
  try {
    const data = JSON.parse(jsonString);
    if (!data.categories || !data.items) {
      throw new Error("Formato de respaldo inválido");
    }

    await db.transaction('rw', db.categories, db.items, async () => {
      await db.categories.clear();
      await db.items.clear();
      await db.categories.bulkAdd(data.categories);
      await db.items.bulkAdd(data.items);
    });
    return true;
  } catch (error) {
    console.error("Error al importar la base de datos:", error);
    return false;
  }
};

export const requestPersistentStorage = async () => {
  if (navigator.storage && navigator.storage.persist) {
    const isPersisted = await navigator.storage.persist();
    console.log(`Persisted storage granted: ${isPersisted}`);
    return isPersisted;
  }
  return false;
};
