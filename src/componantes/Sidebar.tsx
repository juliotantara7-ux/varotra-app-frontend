import { NavLink } from "react-router-dom";
import "../styles/sidebar.css";
import { SidbarData } from "../data/SidbarData";




type SidebarProps = {
  isOpen: boolean;
};

const Sidebar = ({ isOpen }: SidebarProps) => {



  return (
    <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>

      {/* MENU */}
      <ul>
        {SidbarData.map((item) => (
          <li key={item.id}>
            <NavLink
              to={item.path}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <span className="icon">{item.icon}</span>
              <span className="label">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>

     

    </aside>
  );
};

export default Sidebar;