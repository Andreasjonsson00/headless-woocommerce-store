import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CardElement,
  Elements,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import Loader from "../components/Loader";
import { useCart } from "../context/cart";
import { formatPrice } from "../utils/formatPrice";
import "./Checkout.css";

const initialForm = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  address_1: "",
  city: "",
  postcode: "",
  country: "SE",
};
const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;
const cardElementOptions = {
  style: {
    base: {
      color: "#233027",
      fontFamily: "Manrope, sans-serif",
      fontSize: "14px",
      "::placeholder": { color: "#647068" },
    },
  },
};

function StripeCheckoutForm({ form, updateField, checkout, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    setIsSubmitting(true);
    setError("");
    const { email, phone, ...shippingAddress } = form;
    const { error: stripeError, paymentMethod } =
      await stripe.createPaymentMethod({
        type: "card",
        card: elements.getElement(CardElement),
        billing_details: {
          name: `${form.first_name} ${form.last_name}`,
          email,
          phone,
          address: {
            line1: form.address_1,
            city: form.city,
            postal_code: form.postcode,
            country: form.country,
          },
        },
      });

    if (stripeError) {
      setError(stripeError.message || "Card details could not be verified.");
      setIsSubmitting(false);
      return;
    }

    try {
      const result = await checkout({
        billing_address: form,
        shipping_address: shippingAddress,
        payment_method: "stripe",
        payment_data: [
          { key: "payment_method", value: "stripe" },
          { key: "wc-stripe-payment-method", value: paymentMethod.id },
        ],
      });
      const paymentResult = result.payment_result;
      if (paymentResult?.payment_status === "failure")
        throw new Error("The payment was declined. Please try another card.");
      // Stripe may still require authentication before the order is paid.
      const paid = ["processing", "completed"].includes(result.status);
      if (paid || (paymentResult?.payment_status === "success" && !paymentResult.redirect_url)) {
        onSuccess(result);
        return;
      }
      if (paymentResult?.redirect_url) {
        window.location.assign(paymentResult.redirect_url);
        return;
      }
      throw new Error("Payment could not be confirmed. Please check your order before retrying.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="checkout-form" onSubmit={submit}>
      <div className="checkout-fields">
        <label>
          First name
          <input
            name="first_name"
            value={form.first_name}
            onChange={updateField}
            required
          />
        </label>
        <label>
          Last name
          <input
            name="last_name"
            value={form.last_name}
            onChange={updateField}
            required
          />
        </label>
        <label className="checkout-wide">
          Email
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={updateField}
            required
          />
        </label>
        <label className="checkout-wide">
          Phone
          <input
            name="phone"
            type="tel"
            value={form.phone}
            onChange={updateField}
            required
          />
        </label>
        <label className="checkout-wide">
          Address
          <input
            name="address_1"
            value={form.address_1}
            onChange={updateField}
            required
          />
        </label>
        <label>
          Postcode
          <input
            name="postcode"
            value={form.postcode}
            onChange={updateField}
            required
          />
        </label>
        <label>
          City
          <input
            name="city"
            value={form.city}
            onChange={updateField}
            required
          />
        </label>
        <label className="checkout-wide">
          Country
          <select name="country" value={form.country} onChange={updateField}>
            <option value="SE">Sweden</option>
          </select>
        </label>
        <label className="checkout-wide">
          Card details
          <div className="stripe-card">
            <CardElement options={cardElementOptions} />
          </div>
        </label>
      </div>
      {error && (
        <p className="checkout-error" role="alert">
          {error}
        </p>
      )}
      <button
        className="button checkout-submit"
        disabled={isSubmitting || !stripe}
        type="submit"
      >
        {isSubmitting ? "Processing payment…" : "Pay securely"}
      </button>
    </form>
  );
}

function Checkout() {
  const { cart, status, checkout, getCart } = useCart();
  const [form, setForm] = useState(initialForm);
  const navigate = useNavigate();

  const handleSuccess = (order) => {
    navigate("/order-confirmation", {
      replace: true,
      state: { confirmed: true, orderId: order.order_id || order.order?.id },
    });
    getCart();
  };

  const updateField = (event) =>
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

  if (status === "loading")
    return (
      <div className="checkout-message">
        <Loader label="Loading checkout" />
      </div>
    );
  if (!cart?.items?.length)
    return (
      <section className="checkout-page checkout-success">
        <p>Your cart is empty.</p>
        <Link className="button" to="/products">
          Go to shop
        </Link>
      </section>
    );

  return (
    <section className="checkout-page">
      <header className="checkout-heading">
        <p>Secure checkout</p>
        <h1>Your details.</h1>
      </header>
      <div className="checkout-layout">
        <Elements stripe={stripePromise}>
          <StripeCheckoutForm
            form={form}
            updateField={updateField}
            checkout={checkout}
            onSuccess={handleSuccess}
          />
        </Elements>
        <aside className="checkout-summary">
          <h2>Order summary</h2>
          {cart.items.map((item) => (
            <p key={item.key}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{formatPrice(item.totals?.line_total, cart.totals)}</span>
            </p>
          ))}
          <p className="checkout-total">
            <span>Total</span>
            <span>{formatPrice(cart.totals?.total_price, cart.totals)}</span>
          </p>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;
