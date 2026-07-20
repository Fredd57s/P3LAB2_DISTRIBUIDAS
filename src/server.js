require("dotenv").config();
require("./events/payment.worker");

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const payphoneRoutes = require("./routes/payphone.routes");
const paypalRoutes = require("./routes/paypal.routes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.use("/api/payphone", payphoneRoutes);
app.use("/api/paypal", paypalRoutes);

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});