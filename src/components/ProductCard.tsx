import { ChefHat, Plus, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { money } from "../lib/api";
import { productImageUrls } from "../lib/products";
import type { Product } from "../lib/types";
import { QuantityStepper } from "./ui";

export function ProductCard({ product, orderable }: { product: Product; orderable: boolean }) {
  const { lines, add, setQuantity } = useCart();
  const quantity = lines.find((line) => line.product.id === product.id)?.quantity ?? 0;
  const image = productImageUrls(product)[0];
  const href = `/produit/${product.slug}`;

  return (
    <article className={quantity > 0 ? "dish-card in-cart" : "dish-card"}>
      <div className="dish-media">
        <Link to={href} className="dish-media-link" tabIndex={-1} aria-hidden="true">
          {image ? (
            <img src={image} alt="" loading="lazy" decoding="async" />
          ) : (
            <span className="dish-media-empty"><ChefHat /><span>Photo à venir</span></span>
          )}
        </Link>
        <strong className="dish-price price">{money(product.price)}</strong>
      </div>

      <div className="dish-body">
        <h3><Link to={href}>{product.name}</Link></h3>
        <p>{product.description || "Portion généreuse, préparée à la commande."}</p>
        <div className="dish-footer">
          {product.portions > 1 ? (
            <span className="dish-meta"><UsersRound aria-hidden="true" />Pour {product.portions} personnes</span>
          ) : <span />}
          {quantity > 0 ? (
            <QuantityStepper size="sm" value={quantity} onChange={(next) => setQuantity(product.id, next)} label={product.name} />
          ) : (
            <button type="button" className="add-button" onClick={() => add(product)} disabled={!orderable} aria-label={`Ajouter ${product.name} au panier`}>
              <Plus aria-hidden="true" />
              <span>Ajouter</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
