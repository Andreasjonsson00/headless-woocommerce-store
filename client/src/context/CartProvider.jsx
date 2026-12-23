import { useCallback, useEffect, useRef, useState } from "react";
import { CartContext } from "./cart";

const CART_API = "/wp-json/wc/store/v1/cart";

function readCartHeaders(response) {
  return {
    nonce: response.headers.get("Nonce"),
    cartToken: response.headers.get("Cart-Token"),
  };
}

function CartProvider({ children }) {
  const [cart, setCart] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const authHeaders = useRef({ nonce: null, cartToken: null });

  const saveCart = useCallback(async (response) => {
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      throw new Error(payload?.message || "Cart request failed");
    }

    const headers = readCartHeaders(response);
    authHeaders.current = {
      nonce: headers.nonce || authHeaders.current.nonce,
      cartToken: headers.cartToken || authHeaders.current.cartToken,
    };

    const nextCart = await response.json();
    setCart(nextCart);
    return nextCart;
  }, []);

  const getCart = useCallback(async () => {
    setStatus("loading");
    setError(null);

    try {
      await saveCart(await fetch(CART_API, { credentials: "include" }));
      setStatus("success");
    } catch {
      setError("Could not load your cart.");
      setStatus("error");
    }
  }, [saveCart]);

  useEffect(() => {
    Promise.resolve().then(getCart);
  }, [getCart]);

  const updateCart = useCallback(
    async (endpoint, body, showCartError = true) => {
      setIsUpdating(true);
      setError(null);

      try {
        const headers = { "Content-Type": "application/json" };

        if (authHeaders.current.nonce)
          headers.Nonce = authHeaders.current.nonce;
        if (authHeaders.current.cartToken)
          headers["Cart-Token"] = authHeaders.current.cartToken;

        return await saveCart(
          await fetch(`${CART_API}/${endpoint}`, {
            method: "POST",
            credentials: "include",
            headers,
            body: JSON.stringify(body),
          }),
        );
      } catch (requestError) {
        if (showCartError)
          setError("Could not update your cart. Please try again.");
        throw requestError;
      } finally {
        setIsUpdating(false);
      }
    },
    [saveCart],
  );

  const checkout = useCallback(async (checkoutData) => {
    const headers = { "Content-Type": "application/json" };

    if (authHeaders.current.nonce) headers.Nonce = authHeaders.current.nonce;
    if (authHeaders.current.cartToken)
      headers["Cart-Token"] = authHeaders.current.cartToken;

    const response = await fetch("/wp-json/wc/store/v1/checkout", {
      method: "POST",
      credentials: "include",
      headers,
      body: JSON.stringify(checkoutData),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        payload?.message ||
          "Checkout could not be completed. Please try again.",
      );
    }

    return payload;
  }, []);

  const value = {
    cart,
    status,
    error,
    isUpdating,
    itemCount: cart?.items_count ?? 0,
    getCart,
    addItem: (id, quantity = 1) => updateCart("add-item", { id, quantity }),
    updateItem: (key, quantity) => updateCart("update-item", { key, quantity }),
    removeItem: (key) => updateCart("remove-item", { key }),
    applyCoupon: (code) => updateCart("apply-coupon", { code }, false),
    removeCoupon: (code) => updateCart("remove-coupon", { code }, false),
    checkout,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export default CartProvider;
