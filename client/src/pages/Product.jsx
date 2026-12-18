import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loader from "../components/Loader";
import { useCart } from "../context/cart";
import "./Product.css";

const PRODUCTS_API = "/wp-json/wc/store/v1/products";

function formatPrice(prices) {
  if (!prices?.price) return "Price unavailable";

  const amount =
    Number(prices.price) / 10 ** Number(prices.currency_minor_unit ?? 2);

  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: prices.currency_code ?? "SEK",
    maximumFractionDigits: 0,
  }).format(amount);
}

function Product() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");
  const [showLoader, setShowLoader] = useState(false);
  const [addStatus, setAddStatus] = useState("idle");
  const { addItem, isUpdating } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setShowLoader(true);
    }, 500);

    async function loadProduct() {
      try {
        const response = await fetch(
          `${PRODUCTS_API}/${encodeURIComponent(slug)}`,
          {
            signal: controller.signal,
          },
        );

        if (!response.ok) throw new Error("Could not load product");

        setProduct(await response.json());
        setStatus("success");
      } catch (error) {
        if (error.name !== "AbortError") setStatus("error");
      } finally {
        clearTimeout(timer);
      }
    }

    loadProduct();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [slug]);

  if (status === "loading") {
    return (
      <div className="product-page-message">
        {showLoader && <Loader label="Loading product" />}
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="product-page-message" role="alert">
        <p>We could not load this product.</p>
        <Link to="/products">Back to products</Link>
      </div>
    );
  }

  const image = product.images?.[0];

  async function handleAddToCart() {
    setAddStatus("idle");

    try {
      await addItem(product.id);
      setAddStatus("success");
    } catch {
      setAddStatus("error");
    }
  }

  return (
    <article className="product-page">
      <Link className="back-link" to="/products">
        ← Back to products
      </Link>
      <div className="product-layout">
        <div className="product-main-image">
          {image ? (
            <img
              src={image.src}
              alt={image.alt || product.name}
              fetchPriority="high"
              loading="eager"
            />
          ) : (
            <span>STEG.</span>
          )}
        </div>
        <div className="product-info">
          <p className="product-category">
            {product.categories?.[0]?.name || "Shoes"}
          </p>
          <h1>{product.name}</h1>
          <p className="product-price">{formatPrice(product.prices)}</p>
          {product.description && (
            <div
              className="product-description"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          )}
          <p
            className={
              product.is_in_stock ? "stock-status" : "stock-status is-sold-out"
            }
          >
            {product.is_in_stock ? "In stock" : "Sold out"}
          </p>
          <button
            className="add-to-cart"
            type="button"
            disabled={!product.is_in_stock || isUpdating}
            onClick={handleAddToCart}
          >
            {isUpdating ? "Adding…" : "Add to cart"}
          </button>
          {addStatus === "error" && (
            <p className="cart-feedback is-error" role="alert">
              Could not add this product.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default Product;
