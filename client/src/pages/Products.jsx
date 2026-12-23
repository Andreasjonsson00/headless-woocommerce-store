import { useEffect, useLayoutEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Loader from "../components/Loader";
import { formatPrice } from "../utils/formatPrice";
import "./Products.css";

const PRODUCTS_API = "/wp-json/wc/store/v1/products";

function Products() {
  const { key } = useLocation();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [showLoader, setShowLoader] = useState(false);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [key]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setShowLoader(true);
    }, 500);

    async function loadProducts() {
      try {
        const response = await fetch(PRODUCTS_API, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Could not load products");

        const data = await response.json();

        setProducts(data);
        setStatus("success");
      } catch (error) {
        if (error.name !== "AbortError") setStatus("error");
      } finally {
        clearTimeout(timer);
      }
    }

    loadProducts();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, []);

  return (
    <section className="products-page">
      <header className="products-heading">
        <p>Our collection</p>
        <h1>Find your next step.</h1>
      </header>

      {status === "loading" && (
        <div className="products-message">
          {showLoader && <Loader label="Loading products" />}
        </div>
      )}
      {status === "error" && (
        <p className="products-message" role="alert">
          We could not load the products. Please try again later.
        </p>
      )}
      {status === "success" && products.length === 0 && (
        <p className="products-message">No products are available right now.</p>
      )}
      {status === "success" && products.length > 0 && (
        <div className="product-grid">
          {products.map((product) => {
            const image = product.images?.[0];

            return (
              <Link
                className="product-card"
                to={`/products/${product.slug}`}
                key={product.id}
              >
                <div className="product-image-wrap">
                  {image ? (
                    <img src={image.src} alt={image.alt || product.name} />
                  ) : (
                    <div className="product-image-placeholder">STEG.</div>
                  )}
                  {!product.is_in_stock && (
                    <span className="sold-out">Sold out</span>
                  )}
                </div>
                <div className="product-details">
                  <h2>{product.name}</h2>
                  <p>
                    {formatPrice(
                      product.prices?.price,
                      product.prices,
                      "Price unavailable",
                    )}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Products;
