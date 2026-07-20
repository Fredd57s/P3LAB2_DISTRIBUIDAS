const axios = require("axios");

async function getPaypalAccessToken() {
  const auth = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
  ).toString("base64");

  const response = await axios.post(
    `${process.env.PAYPAL_BASE_URL}/v1/oauth2/token`,
    "grant_type=client_credentials",
    {
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded"
      }
    }
  );

  return response.data.access_token;
}

async function createPaypalOrder(orderData = {}) {
  const accessToken = await getPaypalAccessToken();

  const amount = Number(orderData.amount || 0);

  if (!amount || amount <= 0) {
    throw new Error("El monto de PayPal debe ser mayor a cero.");
  }

  const amountInDollars = (amount / 100).toFixed(2);

  const body = {
    intent: "CAPTURE",
    purchase_units: [
      {
        reference_id: `ORDER-${Date.now()}`,
        description: orderData.reference || "Compra laboratorio Node",
        amount: {
          currency_code: "USD",
          value: amountInDollars
        }
      }
    ]
  };

  const response = await axios.post(
    `${process.env.PAYPAL_BASE_URL}/v2/checkout/orders`,
    body,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      }
    }
  );

  return response.data;
}

async function capturePaypalOrder(orderId) {
  const accessToken = await getPaypalAccessToken();

  const response = await axios.post(
    `${process.env.PAYPAL_BASE_URL}/v2/checkout/orders/${orderId}/capture`,
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      }
    }
  );

  return response.data;
}

module.exports = {
  createPaypalOrder,
  capturePaypalOrder
};