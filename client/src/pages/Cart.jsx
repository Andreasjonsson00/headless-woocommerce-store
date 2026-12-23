import { Link } from "react-router-dom";
import { useState } from "react";
import Loader from "../components/Loader";
import { useCart } from "../context/cart";
import { formatPrice } from "../utils/formatPrice";
import "./Cart.css";

function getProductSlug(item) {
  const path = item.permalink?.split("?")[0].replace(/\/$/, "");
  return path?.split("/").filter(Boolean).at(-1);
}

function Cart() {
  const {
    cart,
    status,
    error,
    isUpdating,
    updateItem,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");

  async function handleCoupon(event) {
    event.preventDefault();
    const code = couponCode.trim();
    if (!code) return;
    setCouponError("");
    try {
      await applyCoupon(code);
      setCouponCode("");
    } catch (requestError) {
      setCouponError(requestError.message);
    }
  }

  async function handleRemoveCoupon(code) {
    setCouponError("");
    try {
      await removeCoupon(code);
    } catch (requestError) {
      setCouponError(requestError.message);
    }
  }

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
                    {productPath ? (
                      <Link to={productPath}>{item.name}</Link>
                    ) : (
                      item.name
                    )}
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
          <form className="coupon-form" onSubmit={handleCoupon}>
            <label htmlFor="coupon-code">Discount code</label>
            <div className="coupon-input">
              <input
                id="coupon-code"
                value={couponCode}
                onChange={(event) => setCouponCode(event.target.value)}
                placeholder="Enter code"
                required
              />
              <button type="submit" disabled={isUpdating || !couponCode.trim()}>
                Apply
              </button>
            </div>
          </form>
          {couponError && (
            <p className="coupon-error" role="alert">
              {couponError}
            </p>
          )}
          {(cart.coupons ?? []).map((coupon) => (
            <p className="coupon-applied" key={coupon.code}>
              <span>{coupon.code}</span>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => handleRemoveCoupon(coupon.code)}
              >
                Remove
              </button>
            </p>
          ))}
          <p>
            Subtotal{" "}
            <span>{formatPrice(cart.totals?.total_items, cart.totals)}</span>
          </p>
          <p>
            Shipping{" "}
            <span>{formatPrice(cart.totals?.total_shipping, cart.totals)}</span>
          </p>
          {Number(cart.totals?.total_discount) > 0 && (
            <p>
              Discount{" "}
              <span>
                −{formatPrice(cart.totals.total_discount, cart.totals)}
              </span>
            </p>
          )}
          <p className="cart-total">
            Total{" "}
            <span>{formatPrice(cart.totals?.total_price, cart.totals)}</span>
          </p>
          <Link className="button" to="/checkout">
            Checkout
          </Link>
        </aside>
      </div>
    </section>
  );
}

export default Cart;
