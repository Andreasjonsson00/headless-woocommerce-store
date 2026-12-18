import { Link } from "react-router-dom";
import Loader from "../components/Loader";
import { useCart } from "../context/cart";
import "./Cart.css";

function formatPrice(amount, currency) {
  if (amount === undefined || amount === null) return "—";

  const value =
    Number(amount) / 10 ** Number(currency?.currency_minor_unit ?? 2);

  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: currency?.currency_code ?? "SEK",
    maximumFractionDigits: 0,
  }).format(value);
}

function getProductSlug(item) {
  const path = item.permalink?.split("?")[0].replace(/\/$/, "");
  return path?.split("/").filter(Boolean).at(-1);
}

function Cart() {
  const { cart, status, error, isUpdating, updateItem, removeItem } = useCart();

  if (status === "loading") {
    return (
      <div className="cart-message">
        <Loader label="Loading cart" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="cart-message" role="alert">
        {error}
      </div>
    );
  }

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <section className="cart-page cart-empty">
        <p>Your cart is empty.</p>
        <Link className="button" to="/products">
          Continue shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <header className="cart-heading">
        <p>Your selection</p>
        <h1>Cart.</h1>
      </header>

      {error && (
        <p className="cart-error" role="alert">
          {error}
        </p>
      )}

      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => {
            const image = item.images?.[0];
            const slug = getProductSlug(item);
            const productPath = slug ? `/products/${slug}` : null;

            return (
              <article className="cart-item" key={item.key}>
                <div className="cart-item-image">
                  {image && productPath && (
                    <Link to={productPath}>
                      <img
                        src={image.thumbnail || image.src}
                        alt={image.alt || item.name}
                      />
                    </Link>
                  )}
                  {image && !productPath && (
                    <img
                      src={image.thumbnail || image.src}
                      alt={image.alt || item.name}
                    />
                  )}
                </div>
                <div className="cart-item-details">
                  <h2>
                    {productPath ? <Link to={productPath}>{item.name}</Link> : item.name}
                  </h2>
                  <p>{formatPrice(item.prices?.price, item.prices)}</p>
                  <div
                    className="quantity-control"
                    aria-label={`${item.name} quantity`}
                  >
                    <button
                      disabled={isUpdating || item.quantity <= 1}
                      onClick={() => updateItem(item.key, item.quantity - 1)}
                      type="button"
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      disabled={isUpdating}
                      onClick={() => updateItem(item.key, item.quantity + 1)}
                      type="button"
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="remove-item"
                    disabled={isUpdating}
                    onClick={() => removeItem(item.key)}
                    type="button"
                  >
                    Remove
                  </button>
                </div>
                <p className="cart-item-total">
                  {formatPrice(item.totals?.line_total, cart.totals)}
                </p>
              </article>
            );
          })}
        </div>

        <aside className="cart-summary">
          <p>
            Subtotal{" "}
            <span>{formatPrice(cart.totals?.total_items, cart.totals)}</span>
          </p>
          <p>
            Shipping{" "}
            <span>{formatPrice(cart.totals?.total_shipping, cart.totals)}</span>
          </p>
          <p className="cart-total">
            Total{" "}
            <span>{formatPrice(cart.totals?.total_price, cart.totals)}</span>
          </p>
          <button className="button" type="button">
            Checkout
          </button>
        </aside>
      </div>
    </section>
  );
}

export default Cart;
