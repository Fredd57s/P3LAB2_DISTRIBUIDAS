const express = require("express");
const router = express.Router();

const {
  createPaypalOrder,
  capturePaypalOrder
} = require("../services/paypal.service");

const { publishPaymentEvent } = require("../events/payment.bus");

router.get("/config", (req, res) => {
  res.json({
    clientId: process.env.PAYPAL_CLIENT_ID,
    currency: "USD"
  });
});

router.post("/create-order", async (req, res) => {
  try {
    const order = await createPaypalOrder(req.body);

    publishPaymentEvent("payment.created", {
      provider: "PAYPAL",
      orderId: order.id,
      status: order.status,
      amount: req.body.amount
    });

    res.json({
      id: order.id,
      status: order.status
    });
  } catch (error) {
    publishPaymentEvent("payment.failed", {
      provider: "PAYPAL",
      reason: error.response?.data || error.message
    });

    res.status(500).json({
      ok: false,
      message: "Error creando orden PayPal",
      detail: error.response?.data || error.message
    });
  }
});

router.post("/capture-order/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;

    const capture = await capturePaypalOrder(orderId);

    publishPaymentEvent("payment.approved", {
      provider: "PAYPAL",
      orderId,
      status: capture.status,
      payer: capture.payer?.email_address || "Sandbox buyer"
    });

    publishPaymentEvent("payment.confirmed", {
      provider: "PAYPAL",
      confirmation: capture
    });

    res.json({
      ok: true,
      provider: "PAYPAL",
      status: capture.status,
      capture
    });
  } catch (error) {
    publishPaymentEvent("payment.failed", {
      provider: "PAYPAL",
      reason: error.response?.data || error.message
    });

    res.status(500).json({
      ok: false,
      message: "Error capturando orden PayPal",
      detail: error.response?.data || error.message
    });
  }
});

module.exports = router;