import React, { useRef, useState } from 'react';
import { ClothingItem, ClothingCategory } from '../types';
import { fileToBase64, generateId } from '../utils';
import { Camera, Shirt, Trash2, Plus, Layers, Tag } from 'lucide-react';

interface WardrobeProps {
  items: ClothingItem[];
  setItems: React.Dispatch<React.SetStateAction<ClothingItem[]>>;
}

export const Wardrobe: React.FC<WardrobeProps> = ({ items, setItems }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeCategory, setActiveCategory] = useState<ClothingCategory>('top');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const categoryItems = items.filter(i => i.category === activeCategory);
      // Find the highest existing number to increment from, or start at 0
      const maxNumber = categoryItems.length > 0 
        ? Math.max(...categoryItems.map(i => i.itemNumber || 0)) 
        : 0;
      
      let nextNumber = maxNumber + 1;
      const newItems: ClothingItem[] = [];
      
      for (let i = 0; i < e.target.files.length; i++) {
        const file = e.target.files[i];
        try {
          const base64 = await fileToBase64(file);
          newItems.push({
            id: generateId(),
            data: base64,
            timestamp: Date.now(),
            category: activeCategory,
            itemNumber: nextNumber++,
          });
        } catch (error) {
          console.error("Error uploading file", error);
        }
      }

      setItems((prev) => [...prev, ...newItems]);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter(item => item.id !== id));
  };

  const triggerUpload = (category: ClothingCategory) => {
    setActiveCategory(category);
    // Use timeout to ensure state update before click
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 0);
  };

  const renderSection = (title: string, category: ClothingCategory, icon: React.ReactNode, bgColor: string) => {
    const categoryItems = items.filter(item => item.category === category);
    // Sort by item number
    categoryItems.sort((a, b) => (a.itemNumber || 0) - (b.itemNumber || 0));
    
    return (
      <div className={`p-5 rounded-xl border border-slate-100 shadow-sm ${bgColor} mb-6`}>
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-bold text-slate-700 flex items-center gap-2">
            <div className="bg-white p-2 rounded-lg shadow-sm">
              {icon}
            </div>
            {title}
            <span className="text-xs font-normal text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-100">
              {categoryItems.length} 件
            </span>
          </h4>
          <button 
            onClick={() => triggerUpload(category)}
            className="text-xs bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-1 hover:bg-indigo-700 transition-colors shadow-sm font-medium"
          >
            <Plus size={14} /> 添加
          </button>
        </div>

        {categoryItems.length === 0 ? (
          <div 
            onClick={() => triggerUpload(category)}
            className="border-2 border-dashed border-slate-300/60 bg-white/50 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-white hover:border-indigo-300 transition-all min-h-[120px]"
          >
            <Camera size={24} className="mb-2 opacity-50" />
            <p className="text-sm font-medium">点击上传{title}照片</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
            {categoryItems.map((item) => (
              <div key={item.id} className="relative aspect-square group rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                <img 
                  src={`data:image/jpeg;base64,${item.data}`} 
                  alt={`${title} #${item.itemNumber}`} 
                  className="w-full h-full object-cover"
                />
                
                {/* Number Badge */}
                <div className="absolute top-2 left-2 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-sm shadow-sm flex items-center gap-1">
                  <Tag size={10} />
                  <span>#{item.itemNumber}</span>
                </div>

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors transform scale-90 group-hover:scale-100"
                    title="删除"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
             <div 
               onClick={() => triggerUpload(category)}
               className="aspect-square border-2 border-dashed border-slate-300/60 bg-white/50 rounded-xl flex flex-col items-center justify-center text-slate-300 cursor-pointer hover:bg-white hover:border-indigo-300 hover:text-indigo-400 transition-all"
             >
               <Plus size={24} />
               <span className="text-[10px] mt-1">添加</span>
             </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4 px-1">
         <h3 className="font-bold text-slate-800 text-lg">我的衣柜</h3>
         <span className="text-xs text-slate-400">已分类整理</span>
      </div>

      {renderSection("上衣衣柜", "top", <Shirt size={20} className="text-indigo-600" />, "bg-indigo-50/50")}
      {renderSection("裤装衣柜", "bottom", <Layers size={20} className="text-purple-600" />, "bg-purple-50/50")}

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept="image/*" 
        multiple 
      />
    </div>
  );
};