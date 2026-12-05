
const mongoose = require("mongoose");
const PaymentMethod = require("../models/PaymentMethod");
const Transaction = require("../models/Transaction");

// CREATE Payment Method
const createPaymentMethod = async (req, res) => {
    try {
        const { name } = req.body;

        const paymentMethod = await PaymentMethod.create({
            name
        });

        res.status(201).json({
            message: "Payment method created successfully",
            data: paymentMethod
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Payment method already exists"
            });
        }

        res.status(400).json({
            message: error.message
        });
    }
};

// GET All Payment Methods
const getPaymentMethods = async (req, res) => {
    try {
        const paymentMethods = await PaymentMethod.find().sort({
            name: 1
        });

        res.status(200).json({
            count: paymentMethods.length,
            data: paymentMethods
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET Payment Method By ID
const getPaymentMethodById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid payment method ID"
            });
        }

        const paymentMethod = await PaymentMethod.findById(id);

        if (!paymentMethod) {
            return res.status(404).json({
                message: "Payment method not found"
            });
        }

        res.status(200).json({
            data: paymentMethod
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// UPDATE Payment Method
const updatePaymentMethod = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid payment method ID"
            });
        }

        if (name === undefined) {
            return res.status(400).json({
                message: "Name is required for update"
            });
        }

        const updatedPaymentMethod =
            await PaymentMethod.findByIdAndUpdate(
                id,
                { name },
                {
                    new: true,
                    runValidators: true
                }
            );

        if (!updatedPaymentMethod) {
            return res.status(404).json({
                message: "Payment method not found"
            });
        }

        res.status(200).json({
            message: "Payment method updated successfully",
            data: updatedPaymentMethod
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Payment method already exists"
            });
        }

        res.status(400).json({
            message: error.message
        });
    }
};

// DELETE Payment Method
const deletePaymentMethod = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid payment method ID"
            });
        }

        const paymentMethod = await PaymentMethod.findById(id);

        if (!paymentMethod) {
            return res.status(404).json({
                message: "Payment method not found"
            });
        }

        const hasTransactions = await Transaction.exists({
            paymentMethod: id
        });

        if (hasTransactions) {
            return res.status(400).json({
                message: "Cannot delete a payment method used by transactions"
            });
        }

        await PaymentMethod.findByIdAndDelete(id);

        res.status(200).json({
            message: "Payment method deleted successfully",
            data: paymentMethod
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createPaymentMethod,
    getPaymentMethods,
    getPaymentMethodById,
    updatePaymentMethod,
    deletePaymentMethod
};
