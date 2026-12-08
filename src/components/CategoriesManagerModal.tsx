import { useState } from 'react';
import { Layers, Plus, Trash2, Edit3, X, Check, Tag } from 'lucide-react';
import { getCategoryLabel } from '../data/defaults';
import { useLanguage } from '../i18n/LanguageContext';
import { CategoryConfig, RoutineItem } from '../types/routine';

interface CategoriesManagerModalProps {
  isOpen: boolean;
  categories: Record<string, CategoryConfig>;
  routines: RoutineItem[];
  onUpsertCategory: (key: string, label: string, colorHex: string) => void;
  onDeleteCategory: (key: string) => void;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#7C5CC4', '#C94B7C', '#3B8A5E', '#2F79B8', 
  '#C26D1F', '#4F5AA8', '#258277', '#E91E63', '#9C27B0'
];

export function CategoriesManagerModal({
  isOpen,
  categories,
  routines,
  onUpsertCategory,
  onDeleteCategory,
  onClose,
}: CategoriesManagerModalProps) {
  const { lang, dir, isEn, tr } = useLanguage();
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [keyInput, setKeyInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [colorInput, setColorInput] = useState('#7C5CC4');
  const [isAdding, setIsAdding] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleStartAdd = () => {
    setIsAdding(true);
    setEditingKey(null);
    setKeyInput('');
    setLabelInput('');
    setColorInput('#7C5CC4');
    setErrorMsg('');
  };

  const handleStartEdit = (key: string, config: CategoryConfig) => {
    setEditingKey(key);
    setKeyInput(key);
    setLabelInput(config.label);
    setColorInput(config.colorHex || '#7C5CC4');
    setIsAdding(true);
    setErrorMsg('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedLabel = labelInput.trim();
    const trimmedKey = (editingKey || keyInput).trim().toUpperCase().replace(/\s+/g, '_');

    if (!trimmedLabel) {
      setErrorMsg(tr('يرجى إدخال اسم التصنيف', 'Please enter a category name'));
      return;
    }
    if (!trimmedKey) {
      setErrorMsg(tr('يرجى إدخال رمز فريد للتصنيف (Key)', 'Please enter a unique category key'));
      return;
    }

    onUpsertCategory(trimmedKey, trimmedLabel, colorInput);
    setIsAdding(false);
    setEditingKey(null);
    setKeyInput('');
    setLabelInput('');
    setErrorMsg('');
  };

  return (
    <div dir={dir} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-[#171B20] border border-[#E6E8EC] dark:border-[#262C34] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EEF0F3] dark:border-[#242A33] bg-[#F7F8FA] dark:bg-[#12161A]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#6B46C1]/10 text-[#6B46C1] dark:text-[#C5B0F2]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#181D24] dark:text-[#F1F4F8]">
                {tr('إدارة تصنيفات الروتين', 'Manage Routine Categories')}
              </h2>
              <p className="text-xs text-[#5B6472] dark:text-[#9BA4B2]">
                {tr(
                  'إضافة، عرض، وتعديل التصنيفات المخصصة لروتينك اليومي',
                  'Add, view, and customize categories for your daily routines'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr('إغلاق', 'Close')}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5B6472] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!isAdding ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                  {tr('التصنيفات الحالية', 'Current Categories')} ({Object.keys(categories).length})
                </span>
                <button
                  type="button"
                  onClick={handleStartAdd}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6B46C1] px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-[#55359E] transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>{tr('تصنيف جديد', 'New Category')}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(categories).map(([key, config]) => {
                  const routineCount = routines.filter((r) => r.category === key).length;
                  return (
                    <div
                      key={key}
                      className="group relative flex items-center justify-between rounded-2xl border border-[#E6E8EC] dark:border-[#262C34] p-4 bg-[#F7F8FA]/60 dark:bg-[#12161A]/60 hover:shadow-md transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                          style={{ backgroundColor: config.colorHex || '#6B46C1' }}
                        >
                          <Tag className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                            {getCategoryLabel(key, undefined, categories, lang)}
                          </h3>
                          <p className="text-[11px] text-[#5B6472] dark:text-[#9BA4B2]">
                            {routineCount} {tr('مهام مرتبطة', 'linked routines')} • <code className="font-mono text-[10px]">{key}</code>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(key, config)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5B6472] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                          title={tr('تعديل', 'Edit')}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        {routineCount === 0 && (
                          <button
                            type="button"
                            onClick={() => onDeleteCategory(key)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors"
                            title={tr('حذف', 'Delete')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-5 bg-[#F7F8FA] dark:bg-[#12161A] p-5 rounded-2xl border border-[#E6E8EC] dark:border-[#262C34]">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#181D24] dark:text-[#F1F4F8]">
                  {editingKey
                    ? tr('تعديل التصنيف', 'Edit Category')
                    : tr('إضافة تصنيف جديد', 'Add New Category')}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-xs text-[#5B6472] hover:underline"
                >
                  {tr('إلغاء', 'Cancel')}
                </button>
              </div>

              {errorMsg && (
                <div className="rounded-xl bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-400">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                    {tr('اسم التصنيف', 'Category Name')}
                  </label>
                  <input
                    type="text"
                    value={labelInput}
                    onChange={(e) => setLabelInput(e.target.value)}
                    placeholder={tr('مثال: القراءة والتطوير', 'e.g., Reading & Growth')}
                    className="w-full rounded-xl border border-[#CBD2DC] dark:border-[#38414E] bg-white dark:bg-[#1C2128] px-3.5 py-2.5 text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B46C1] focus:outline-none"
                  />
                </div>

                {!editingKey && (
                  <div>
                    <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-1">
                      {tr('الرمز البرمجي (Key)', 'Identifier Key (English)')}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      placeholder={tr('مثال: READING', 'e.g., READING')}
                      className="w-full rounded-xl border border-[#CBD2DC] dark:border-[#38414E] bg-white dark:bg-[#1C2128] px-3.5 py-2.5 font-mono text-sm text-[#181D24] dark:text-[#F1F4F8] focus:border-[#6B46C1] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#5B6472] dark:text-[#9BA4B2] mb-2">
                    {tr('لون التصنيف', 'Category Color')}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {PRESET_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setColorInput(hex)}
                        className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-transform ${
                          colorInput === hex ? 'scale-110 ring-2 ring-offset-2 ring-[#6B46C1]' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: hex }}
                      >
                        {colorInput === hex && <Check className="h-4 w-4 text-white" />}
                      </button>
                    ))}
                    <input
                      type="color"
                      value={colorInput}
                      onChange={(e) => setColorInput(e.target.value)}
                      className="h-8 w-8 rounded-full border-0 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="rounded-xl px-4 py-2 text-xs font-medium text-[#5B6472] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                  {tr('رجوع', 'Back')}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6B46C1] px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-[#55359E] transition-all"
                >
                  <Check className="h-4 w-4" />
                  <span>{tr('حفظ التصنيف', 'Save Category')}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className={`px-6 py-3 border-t border-[#EEF0F3] dark:border-[#242A33] bg-[#F7F8FA] dark:bg-[#12161A] ${isEn ? 'text-left' : 'text-right'}`}>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#E6E8EC] dark:bg-[#262C34] px-4 py-2 text-xs font-medium text-[#181D24] dark:text-[#F1F4F8] hover:bg-black/10 transition-colors"
          >
            {tr('إغلاق', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
}
