import { create } from 'zustand';

interface AppState {
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
  primaryColor: string;
  currentPageTitle: string;
  breadcrumbs: { label: string; path?: string }[];

  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setPrimaryColor: (color: string) => void;
  setCurrentPageTitle: (title: string) => void;
  setBreadcrumbs: (breadcrumbs: { label: string; path?: string }[]) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarCollapsed: false,
  theme: 'light',
  primaryColor: '#FF6B35',
  currentPageTitle: '首页',
  breadcrumbs: [{ label: '首页' }],

  toggleSidebar: () => {
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
  },

  setSidebarCollapsed: (collapsed: boolean) => {
    set({ sidebarCollapsed: collapsed });
  },

  setTheme: (theme: 'light' | 'dark') => {
    set({ theme });
  },

  setPrimaryColor: (color: string) => {
    set({ primaryColor: color });
  },

  setCurrentPageTitle: (title: string) => {
    set({ currentPageTitle: title });
  },

  setBreadcrumbs: (breadcrumbs: { label: string; path?: string }[]) => {
    set({ breadcrumbs });
  },
}));
