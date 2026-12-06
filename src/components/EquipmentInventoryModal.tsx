import React from 'react';
import { Backpack, CheckCircle2, X } from 'lucide-react';
import { CIGDEM_EQUIPMENT_INVENTORY } from '../data/equipmentInventory';

interface EquipmentInventoryModalProps {
  open: boolean;
  onClose: () => void;
}

export const EquipmentInventoryModal: React.FC<EquipmentInventoryModalProps> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-2xl max-h-[85vh] rounded-2xl bg-[#140f24] border border-white/15 shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-black/30">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center">
              <Backpack className="w-4 h-4 text-teal-300" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                Çiğdem’in Ev Ekipman Envanteri
              </h2>
              <p className="text-[11px] text-slate-400">
                Tüm günlük programlar yalnızca elindeki bu ekipmanlara göre üretilir
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CIGDEM_EQUIPMENT_INVENTORY.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-black/35 border border-white/10 p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="px-2 py-0.5 rounded-md text-[11px] font-bold text-slate-950"
                  style={{ backgroundColor: item.colorHex }}
                >
                  {item.shortLabelTr}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-teal-300 font-semibold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{item.quantity} Adet</span>
                </span>
              </div>
              <div className="text-xs font-bold text-white">{item.nameTr}</div>
              <p className="text-[11px] text-rose-200/80">{item.detailTr}</p>
              <p className="text-[11px] text-slate-400 leading-snug">{item.roleTr}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
