
const express = require("express");

const router = express.Router();

const {
    createPaymentMethod,
    getPaymentMethods,
    getPaymentMethodById,
    updatePaymentMethod,
    deletePaymentMethod
} = require("../controllers/paymentMethodController");

router.post("/", createPaymentMethod);

router.get("/", getPaymentMethods);

router.get("/:id", getPaymentMethodById);

router.put("/:id", updatePaymentMethod);

router.delete("/:id", deletePaymentMethod);

module.exports = router;
