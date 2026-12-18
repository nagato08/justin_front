import { useEffect, useState } from "react";
import { api } from "./api";
import type { Category, Product, StoreStatus } from "./types";

/** Menu public et état de la boutique, chargés ensemble. Catégories vides écartées. */
export function useCatalog() {
  const [catalog, setCatalog] = useState<Category[]>([]);
  const [store, setStore] = useState<StoreStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([api<Category[]>("/catalog"), api<StoreStatus>("/store/status")])
      .then(([categories, status]) => {
        if (cancelled) return;
        setCatalog(categories.filter((category) => category.products.length > 0));
        setStore(status);
      })
      .catch(() => {
        if (!cancelled) setError("Le menu n’a pas pu être chargé. Vérifiez votre connexion puis rechargez la page.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { catalog, store, loading, error };
}

/**
 * Sélection pour l'accueil : on prend tour à tour un plat de chaque catégorie
 * (dans l'ordre du menu) pour montrer de la variété plutôt que trois plats identiques.
 */
export function pickFeatured(catalog: Category[], count: number): Product[] {
  const picked: Product[] = [];
  const depth = Math.max(0, ...catalog.map((category) => category.products.length));
  for (let index = 0; index < depth && picked.length < count; index += 1) {
    for (const category of catalog) {
      const product = category.products[index];
      if (product) picked.push(product);
      if (picked.length === count) break;
    }
  }
  return picked;
}
