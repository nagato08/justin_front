import { Search, ShoppingBag, X } from "lucide-react";
import { useMemo, useState } from "react";
import { CartBar } from "../components/CartBar";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { ProductCard } from "../components/ProductCard";
import { Alert, EmptyState, Skeleton } from "../components/ui";
import { useCatalog } from "../lib/useCatalog";

export function MenuPage() {
  const { catalog, store, loading, error } = useCatalog();
  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");

  const sections = useMemo(() => {
    const search = query.trim().toLowerCase();
    return catalog
      .filter((category) => active === "all" || category.id === active)
      .map((category) => ({
        ...category,
        products: search
          ? category.products.filter((product) => `${product.name} ${product.description ?? ""}`.toLowerCase().includes(search))
          : category.products,
      }))
      .filter((category) => category.products.length > 0);
  }, [catalog, active, query]);

  const orderable = Boolean(store?.isOpen);
  const total = catalog.reduce((sum, category) => sum + category.products.length, 0);

  return (
    <>
      <Header />
      <main id="contenu" className="menu-page">
        <section className="menu container" aria-labelledby="menu-title">
          <div className="menu-head">
            <div>
              <h1 id="menu-title">Le menu</h1>
              <p>{loading ? "Chargement des plats…" : `${total} plat${total > 1 ? "s" : ""} disponible${total > 1 ? "s" : ""} aujourd’hui.`}</p>
            </div>
            <div className="search-field">
              <Search aria-hidden="true" />
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un plat" aria-label="Rechercher un plat" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Effacer la recherche"><X /></button>}
            </div>
          </div>

          {store && !store.isOpen && (
            <Alert tone="warning">
              <strong>Les commandes sont fermées pour le moment.</strong> {store.message} Vous pouvez parcourir le menu en attendant.
            </Alert>
          )}
          {error && <Alert tone="danger">{error}</Alert>}

          {catalog.length > 1 && (
            <div className="chips-bar">
              <div className="chips" role="tablist" aria-label="Catégories">
                <button type="button" role="tab" aria-selected={active === "all"} className="chip" onClick={() => setActive("all")}>Tout</button>
                {catalog.map((category) => (
                  <button key={category.id} type="button" role="tab" aria-selected={active === category.id} className="chip" onClick={() => setActive(category.id)}>
                    {category.name}
                    <span className="chip-count">{category.products.length}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading ? (
            <div className="product-grid">
              {[1, 2, 3, 4, 5, 6].map((item) => <Skeleton key={item} className="product-card-skeleton" />)}
            </div>
          ) : !error && catalog.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="Le prochain menu se prépare">
              Aucun plat n’est disponible pour l’instant. Revenez un peu plus tard.
            </EmptyState>
          ) : sections.length === 0 && !error ? (
            <EmptyState icon={Search} title="Aucun plat ne correspond" action={<button type="button" className="button secondary" onClick={() => { setQuery(""); setActive("all"); }}>Tout afficher</button>}>
              Essayez un autre mot ou une autre catégorie.
            </EmptyState>
          ) : (
            sections.map((category) => (
              <section key={category.id} className="menu-section" aria-labelledby={`cat-${category.id}`}>
                <h2 id={`cat-${category.id}`} className="menu-section-title">{category.name}</h2>
                <div className="product-grid">
                  {category.products.map((product) => <ProductCard key={product.id} product={product} orderable={orderable} />)}
                </div>
              </section>
            ))
          )}
        </section>
      </main>
      <Footer />
      <CartBar />
    </>
  );
}
