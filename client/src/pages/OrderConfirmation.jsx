import { useEffect } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import "./Checkout.css";

export default function OrderConfirmation() {
  const { state } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  if (!state?.confirmed) return <Navigate to="/products" replace />;

  return (
    <section className="checkout-page checkout-success">
      <title>Order confirmed</title>
      <p>Order confirmed</p>
      <h1>Thank you!</h1>
      <span>
        {state.orderId
          ? `We’ve received your order #${state.orderId}.`
          : "We’ve received your order."}
      </span>
      <Link className="button" to="/products">
        Continue shopping
      </Link>
    </section>
  );
}
