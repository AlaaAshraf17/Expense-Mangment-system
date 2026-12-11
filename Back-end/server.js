const express=require('express');
require('dotenv').config()
const connectDB=require('./config/db')
const transactionRoutes = require("./routes/transactionRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const paymentMethodRoutes = require("./routes/paymentMethodRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");
const authRoutes = require("./routes/authRoutes");
const app=express()
app.use(express.json())
app.use("/api/transactions",transactionRoutes)
app.use("/api/categories", categoryRoutes);
app.use("/api/payment-methods", paymentMethodRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/auth", authRoutes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);
const port=5000

app.get("/", (req, res) => {
    res.send("Welcome to Spendly Backend!");
});

const startServer=async()=>{
    await connectDB()
    app.listen(port,()=>{
    console.log(`server is running on port ${port}`)
})
}
startServer()