
import DashboardIcon from "@mui/icons-material/Dashboard";
import InventoryIcon from "@mui/icons-material/Inventory";
import SettingsIcon from "@mui/icons-material/Settings";
import AddCardIcon from '@mui/icons-material/AddCard';
import type { SidebarItem } from "../types/SidebarItem";



// Données du menu sidebar
export const SidbarData: SidebarItem[] = [
  {
    id: 1,
    label: "Dashboard",
    path: "/dashboard",
    icon: <DashboardIcon />
  },
  {
    id: 2,
    label: "states",
    path: "/admin/home",
    icon: <InventoryIcon />
  },
  {
    id: 3,
    label: "Register",
    path: "/admin/regiter",
    icon: <SettingsIcon />
  } , {
    id: 5,
    label: "Produit",
    path: "/produit/liste",
    icon: <SettingsIcon />
  },

  {
    id: 6,
    label: " AdminPage",
    path: "/admin/page",
    icon: <AddCardIcon />
  },
 
];

