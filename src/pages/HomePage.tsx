import { ArrowRight, ChefHat, Clock3, MapPin, ShoppingBag, Store } from "lucide-react";
import { Link } from "react-router-dom";
import heroFood from "../assets/hero-food-v2.webp";
import { CartBar } from "../components/CartBar";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { ProductCard } from "../components/ProductCard";
import { Alert, EmptyState, Skeleton } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";
import type { StoreStatus } from "../lib/types";
import { pickFeatured, useCatalog } from "../lib/useCatalog";

export function HomePage() {
  const { user } = useAuth();
  const { catalog, store, loading, error } = useCatalog();
  const featured = pickFeatured(catalog, 3);
  const total = catalog.reduce((sum, category) => sum + category.products.length, 0);
  const orderable = Boolean(store?.isOpen);

  return (
    <>
      <Header />
      <main id="contenu" className="home">
        <section className="hero container">
          <div className="hero-copy">
            <StoreStatusPill store={store} />
            <h1>La cuisine de la maison, <span className="hl">livrée chez vous.</span></h1>
            <p>Des plats généreux préparés à la commande à Douala, suivis en direct jusqu’à votre porte.</p>
            <div className="hero-actions">
              <Link to="/menu" className="button primary lg">Voir le menu</Link>
              {user && <Link to="/orders" className="button secondary lg">Mes commandes</Link>}
            </div>
          </div>
          <figure className="hero-media">
            <img src={heroFood} alt="Assiette de riz, poulet grillé, plantain et crudités" width={720} height={720} fetchPriority="high" />
            <div className="stamp" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <defs><path id="stamp-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
                <text><textPath href="#stamp-circle" textLength="234" lengthAdjust="spacing">Fait maison • Livré chaud • Douala •</textPath></text>
              </svg>
              <span><ChefHat /></span>
            </div>
          </figure>
        </section>

        <section className="featured container" aria-labelledby="featured-title">
          <div className="featured-head">
            <h2 id="featured-title">À la carte aujourd’hui</h2>
            {total > 0 && (
              <Link to="/menu" className="see-all">
                Voir tout<span className="see-all-count"> ({total})</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
          </div>

          {store && !store.isOpen && (
            <Alert tone="warning">
              <strong>Les commandes sont fermées pour le moment.</strong> {store.message} Vous pouvez parcourir le menu en attendant.
            </Alert>
          )}
          {error && <Alert tone="danger">{error}</Alert>}

          {loading ? (
            <div className="product-grid">
              {[1, 2, 3].map((item) => <Skeleton key={item} className="product-card-skeleton" />)}
            </div>
          ) : !error && featured.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="Le prochain menu se prépare">
              Aucun plat n’est disponible pour l’instant. Revenez un peu plus tard.
            </EmptyState>
          ) : (
            <div className="product-grid">
              {featured.map((product) => <ProductCard key={product.id} product={product} orderable={orderable} />)}
            </div>
          )}

          {total > featured.length && (
            <Link to="/menu" className="button secondary lg featured-more">
              Voir tout le menu
              <ArrowRight aria-hidden="true" />
            </Link>
          )}
        </section>

        <section className="how container" aria-labelledby="how-title">
          <h2 id="how-title">Commander prend deux minutes.</h2>
          <ol className="how-bento">
            <li className="how-cell accent wide">
              <ShoppingBag aria-hidden="true" />
              <div><h3>Choisissez vos plats</h3><p>Seuls les plats réellement disponibles aujourd’hui sont affichés.</p></div>
            </li>
            <li className="how-cell inverse">
              <MapPin aria-hidden="true" />
              <div><h3>Placez le point</h3><p>Votre position GPS ou n’importe quel repère sur la carte.</p></div>
            </li>
            <li className="how-cell">
              <span className="how-figure">500 F</span>
              <div><h3>Livraison</h3><p>Le minimum. Le tarif exact dépend de votre quartier.</p></div>
            </li>
            <li className="how-cell muted-cell wide">
              <Clock3 aria-hidden="true" />
              <div><h3>Suivez, puis payez</h3><p>Chaque étape en direct jusqu’au livreur. En espèces à la réception ou par Mobile Money.</p></div>
            </li>
          </ol>
        </section>
      </main>
      <Footer />
      <CartBar />
    </>
  );
}

function StoreStatusPill({ store }: { store: StoreStatus | null }) {
  if (!store) return <span className="status-pill"><Store aria-hidden="true" /> Vérification des commandes…</span>;
  return (
    <span className={store.isOpen ? "status-pill open" : "status-pill closed"}>
      <span className="status-dot" aria-hidden="true" />
      {store.isOpen ? "Commandes ouvertes" : "Commandes fermées"}
    </span>
  );
}
