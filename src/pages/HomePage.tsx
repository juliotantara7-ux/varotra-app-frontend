// src/pages/HomePage.jsx

import "../styles/HomePage.css"; // ✅ CSS séparé

const HomePage = () => {
  return (
    <div className="homepage">
      {/* ✅ Hero Section */}
      <header className="hero">
        <div className="hero-content">
          <h1>Bienvenue chez <span>Vanilla Shop</span></h1>
          <p>Découvrez nos produits divers, de qualité et au meilleur prix.</p>
          <button className="cta-btn">Voir nos produits</button>
        </div>
      </header>

      {/* ✅ Categories Section */}
      <section className="categories">
        <h2>Nos Catégories</h2>
        <div className="category-grid">
          <div className="category-card">
            <img src="/images/electronics.jpg" alt="Électronique" />
            <h3>Électronique</h3>
          </div>
          <div className="category-card">
            <img src="/images/fashion.jpg" alt="Mode" />
            <h3>Mode</h3>
          </div>
          <div className="category-card">
            <img src="/images/home.jpg" alt="Maison" />
            <h3>Maison</h3>
          </div>
          <div className="category-card">
            <img src="/images/food.jpg" alt="Alimentation" />
            <h3>Alimentation</h3>
          </div>
        </div>
      </section>

      {/* ✅ About Section */}
      <section className="about">
        <h2>Pourquoi nous choisir ?</h2>
        <p>
          Chez <strong>Vanilla Shop</strong>, nous mettons un point d’honneur à
          offrir des produits diversifiés, une expérience d’achat agréable et un
          service client réactif. Votre satisfaction est notre priorité.
        </p>
      </section>


    </div>
  );
};

export default HomePage;
