// FILE: src/store/uiStore.ts
import { create } from 'zustand';

interface UIState {
  activeDrawerLeadId: string | null;
  activeModal: string | null;
  editLeadId: string | null;
  sidebarOpen: boolean;
  filterPresets: Record<string, any>;
  columnVisibility: Record<string, boolean>;

  openDrawer: (leadId: string) => void;
  closeDrawer: () => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  openEditLead: (leadId: string) => void;
  closeEditLead: () => void;
  toggleSidebar: () => void;
  setColumnVisibility: (columns: Record<string, boolean>) => void;
  saveFilterPreset: (name: string, filters: any) => void;
  resetUI: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeDrawerLeadId: null,
  activeModal: null,
  editLeadId: null,
  sidebarOpen: true,
  filterPresets: {},
  columnVisibility: {
    id: true,
    clinicName: true,
    doctorName: true,
    phone: true,
    city: true,
    status: true,
    priority: true,
    dealValue: true,
    nextAction: true,
    lastContact: true,
  },

  openDrawer: (leadId) => set({ activeDrawerLeadId: leadId }),
  closeDrawer: () => set({ activeDrawerLeadId: null }),
  openModal: (modalId) => set({ activeModal: modalId }),
  closeModal: () => set({ activeModal: null }),
  openEditLead: (leadId) => set({ editLeadId: leadId }),
  closeEditLead: () => set({ editLeadId: null }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setColumnVisibility: (columnVisibility) => set({ columnVisibility }),
  saveFilterPreset: (name, filters) => set((state) => ({
    filterPresets: { ...state.filterPresets, [name]: filters }
  })),
  resetUI: () => set({
    activeDrawerLeadId: null,
    activeModal: null,
    editLeadId: null,
    filterPresets: {},
  }),
}));
