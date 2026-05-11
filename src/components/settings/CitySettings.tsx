// FILE: src/components/settings/CitySettings.tsx
import React from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { Table } from '../ui/Table';
import { Button } from '../ui/Button';
import { Plus, Trash2, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export const CitySettings: React.FC = () => {
  const { cities, updateCity, addCity, removeCity, saveAllToFirestore } = useSettingsStore();

  const handleAdd = async () => {
    const name = prompt('Enter city name:');
    if (name && name.trim()) {
      addCity({ name: name.trim(), marketSize: 100 });
    }
  };

  const handleRemove = (name: string) => {
    removeCity(name);
  };

  const handleSave = async () => {
    const success = await saveAllToFirestore();
    if (success) {
      toast.success('Cities saved to cloud!');
    } else {
      toast.error('Cloud save failed. Cities saved locally only.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-text-primary">Market Sizes</h3>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={handleAdd}>
            <Plus size={16} className="mr-1" /> Add City
          </Button>
          <Button size="sm" onClick={handleSave} className="flex items-center gap-1">
            <Save size={16} className="mr-1" /> Save Changes
          </Button>
        </div>
      </div>

      <Table headers={['City', 'Market Size', 'Actions']}>
        {cities.map((city) => (
          <tr key={city.name}>
            <td className="px-4 py-3 font-medium text-text-primary">{city.name}</td>
            <td className="px-4 py-3">
              <input
                type="number"
                className="w-24 rounded-lg border border-border-subtle bg-bg-surface px-2 py-1 text-sm text-text-primary focus:outline-none"
                value={city.marketSize}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!isNaN(val)) updateCity(city.name, val);
                }}
              />
            </td>
            <td className="px-4 py-3">
              <Button variant="ghost" size="icon" className="text-danger" onClick={() => handleRemove(city.name)}>
                <Trash2 size={16} />
              </Button>
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
};
