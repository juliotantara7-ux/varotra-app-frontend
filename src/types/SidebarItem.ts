// types/SideBarItem.ts

import type { ReactNode } from "react";


export type SidebarItem = {
  id: number;
  label: string;
  path: string;
  icon: ReactNode; // ⭐ icône dynamique
};