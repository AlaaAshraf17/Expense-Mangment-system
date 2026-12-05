
const mongoose = require("mongoose");

const paymentMethodSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Payment method name is required"],
            trim: true,
            minlength: [2, "Payment method name must be at least 2 characters"]
        }
    },
    {
        timestamps: true
    }
);

paymentMethodSchema.index(
    { name: 1 },
    {
        unique: true,
        collation: { locale: "en", strength: 2 }
    }
);

const PaymentMethod = mongoose.model(
    "PaymentMethod",
    paymentMethodSchema
);

module.exports = PaymentMethod;
