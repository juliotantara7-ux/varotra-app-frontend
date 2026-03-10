// src/App.tsx
import { BrowserRouter,  Route,  Routes } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import ProtectedRoute from "./routes/ProtectedRoute";
import Layout from "./componantes/Layout";

import HomePage from "./pages/HomePage";

import CreateProductPage from "./pages/CreateProductPage";
import Register from "./pages/Register";

import RegisterPage from "./pages/RegisterPage";

import AdminDashboardPage from "./pages/AdminDashboardPage";
import ProduitManage from "./pages/ProduitManage";
import CartPage from "./pages/CartPage";
import ProductListPage from "./pages/ProductListPage";
import StatDashboard from "./pages/StatDashboard";








function App() {
  return (
    <BrowserRouter>
      
        <Routes>
                   {/* Authentification */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
           <Route path="/home" element={<HomePage />} />
           <Route path="/cart" element={<CartPage />} />
          
          
           {/* VENDEUR uniquement */}
         {/*  <Route
            path="/produit/list"
            element={
              <ProtectedRoute roles={["vendeur","admin","client"]}>
                <ProductListPage></ProductListPage>
              </ProtectedRoute>
            }
          /> */}

           <Route
            path="/admin/creation"
            element={
              <ProtectedRoute roles={["admin"]}>
                <CreateProductPage></CreateProductPage>
              </ProtectedRoute>
            }
          />
                     <Route
            path="/admin/regite"
            element={
              <ProtectedRoute roles={["admin"]}>
                <Register></Register>
              </ProtectedRoute>
            }
          />
                  <Route
            path="/admin/regiter"
            element={
              <ProtectedRoute roles={["admin"]}>
                <RegisterPage></RegisterPage>
              </ProtectedRoute>
            }
          />
              <Route
            path="/produit/liste"
            element={
              <ProtectedRoute roles={["admin","vendeur"]}>
                <ProductListPage></ProductListPage>
              </ProtectedRoute>
            }
          />
           <Route
            path="/admin/page"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDashboardPage></AdminDashboardPage>
              </ProtectedRoute>
            }
          />
           <Route
            path="/admin/managaproduit"
            element={
              <ProtectedRoute roles={["admin"]}>
                <ProduitManage></ProduitManage>
              </ProtectedRoute>
            }
          />
           <Route
            path="/admin/home"
            element={
              <ProtectedRoute roles={["admin"]}>
                <StatDashboard></StatDashboard>
              </ProtectedRoute>
            }
          />

        </Route>
     
        </Routes>
      
    </BrowserRouter>
  );
}

export default App;
