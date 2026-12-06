
const mongoose = require("mongoose");
const PaymentMethod = require("../models/PaymentMethod");
const Transaction = require("../models/Transaction");
const AppError = require("../utils/AppError");

// CREATE Payment Method
const createPaymentMethod = async (req, res, next) => {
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
        next(error);
    }
};

// GET All Payment Methods
const getPaymentMethods = async (req, res, next) => {
    try {
        const paymentMethods = await PaymentMethod.find().sort({
            name: 1
        });

        res.status(200).json({
            count: paymentMethods.length,
            data: paymentMethods
        });

    } catch (error) {
        next(error);
    }
};

// GET Payment Method By ID
const getPaymentMethodById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return next(
                new AppError("Invalid payment method ID", 400)
            );
        }

        const paymentMethod = await PaymentMethod.findById(id);

        if (!paymentMethod) {
            return next(
                new AppError("Payment method not found", 404)
            );
        }

        res.status(200).json({
            data: paymentMethod
        });

    } catch (error) {
        next(error);
    }
};

// UPDATE Payment Method
const updatePaymentMethod = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return next(
                new AppError("Invalid payment method ID", 400)
            );
        }

        if (name === undefined) {
            return next(
                new AppError("Name is required for update", 400)
            );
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
            return next(
                new AppError("Payment method not found", 404)
            );
        }

        res.status(200).json({
            message: "Payment method updated successfully",
            data: updatedPaymentMethod
        });

    } catch (error) {
        next(error);
    }
};

// DELETE Payment Method
const deletePaymentMethod = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return next(
                new AppError("Invalid payment method ID", 400)
            );
        }

        const paymentMethod = await PaymentMethod.findById(id);

        if (!paymentMethod) {
            return next(
                new AppError("Payment method not found", 404)
            );
        }

        const hasTransactions = await Transaction.exists({
            paymentMethod: id
        });

        if (hasTransactions) {
            return next(
                new AppError(
                    "Cannot delete a payment method used by transactions",
                    400
                )
            );
        }

        await PaymentMethod.findByIdAndDelete(id);

        res.status(200).json({
            message: "Payment method deleted successfully",
            data: paymentMethod
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPaymentMethod,
    getPaymentMethods,
    getPaymentMethodById,
    updatePaymentMethod,
    deletePaymentMethod
};
