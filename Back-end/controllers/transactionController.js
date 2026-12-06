
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Category = require("../models/Category");
const PaymentMethod = require("../models/PaymentMethod");
const AppError = require("../utils/AppError");

// Create Transaction
const createTransaction = async (req, res, next) => {
    try {
        const {
            title,
            amount,
            type,
            category,
            paymentMethod
        } = req.body;

        // Validate Category ID
        if (!mongoose.isValidObjectId(category)) {
            return next(new AppError("Invalid category ID", 400));
        }

        // Validate Payment Method ID
        if (!mongoose.isValidObjectId(paymentMethod)) {
            return next(new AppError("Invalid payment method ID", 400));
        }

        // Check if Category exists
        const existingCategory = await Category.findById(category);

        if (!existingCategory) {
            return next(new AppError("Category not found", 404));
        }

        // Check if Payment Method exists
        const existingPaymentMethod =
            await PaymentMethod.findById(paymentMethod);

        if (!existingPaymentMethod) {
            return next(new AppError("Payment method not found", 404));
        }

        // Check Category Type
        if (existingCategory.type !== type) {
            return next(
                new AppError(
                    "Category type does not match transaction type",
                    400
                )
            );
        }

        const transaction = await Transaction.create({
            title,
            amount,
            type,
            category,
            paymentMethod
        });

        res.status(201).json({
            message: "Transaction created successfully",
            data: transaction
        });

    } catch (error) {
        next(error);
    }
};

// Escape special regex characters
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// GET All Transactions
const getTransactions = async (req, res, next) => {
    try {
        const {
            type,
            search,
            sortBy = "createdAt",
            sortOrder = "desc",
            page = 1,
            limit = 10
        } = req.query;

        // Validate type
        if (type && !["income", "expense"].includes(type)) {
            return next(
                new AppError("Type must be income or expense", 400)
            );
        }

        // Validate sorting
        const allowedSortFields = ["createdAt", "amount", "title"];

        if (!allowedSortFields.includes(sortBy)) {
            return next(new AppError("Invalid sort field", 400));
        }

        if (!["asc", "desc"].includes(sortOrder)) {
            return next(
                new AppError("Sort order must be asc or desc", 400)
            );
        }

        // Validate pagination
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            !Number.isInteger(limitNumber) ||
            pageNumber < 1 ||
            limitNumber < 1 ||
            limitNumber > 100
        ) {
            return next(new AppError("Invalid page or limit", 400));
        }

        // Build filter
        const filter = {};

        if (type) {
            filter.type = type;
        }

        if (search) {
            filter.title = {
                $regex: escapeRegex(search),
                $options: "i"
            };
        }

        // Sorting
        const sort = {
            [sortBy]: sortOrder === "asc" ? 1 : -1
        };

        // Pagination
        const skip = (pageNumber - 1) * limitNumber;

        const transactions = await Transaction.find(filter)
            .populate("category", "name type")
            .populate("paymentMethod", "name")
            .sort(sort)
            .skip(skip)
            .limit(limitNumber);

        // Count filtered documents
        const totalTransactions = await Transaction.countDocuments(filter);

        const totalPages = Math.ceil(totalTransactions / limitNumber);

        res.status(200).json({
            message: "Transactions fetched successfully",
            pagination: {
                totalTransactions,
                totalPages,
                currentPage: pageNumber,
                limit: limitNumber
            },
            data: transactions
        });

    } catch (error) {
        next(error);
    }
};

// GET Single Transaction
const getTransactionById = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate Transaction ID
        if (!mongoose.isValidObjectId(id)) {
            return next(new AppError("Invalid transaction ID", 400));
        }

        const transaction = await Transaction.findById(id)
            .populate("category", "name type")
            .populate("paymentMethod", "name");

        if (!transaction) {
            return next(new AppError("Transaction not found", 404));
        }

        res.status(200).json({
            data: transaction
        });

    } catch (error) {
        next(error);
    }
};

// Update Transaction
const updateTransaction = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, amount, type, category, paymentMethod } = req.body;

        // 1. Validate Transaction ID
        if (!mongoose.isValidObjectId(id)) {
            return next(new AppError("Invalid transaction ID", 400));
        }

        // 2. Find existing Transaction
        const existingTransaction = await Transaction.findById(id);

        if (!existingTransaction) {
            return next(new AppError("Transaction not found", 404));
        }

        // 3. Allow only specific fields
        const updates = {};

        if (title !== undefined) updates.title = title;
        if (amount !== undefined) updates.amount = amount;
        if (type !== undefined) updates.type = type;
        if (category !== undefined) updates.category = category;

        if (paymentMethod !== undefined) {
            updates.paymentMethod = paymentMethod;
        }

        if (Object.keys(updates).length === 0) {
            return next(
                new AppError("No valid fields provided for update", 400)
            );
        }

        // 4. Determine the final type and category
        const finalType = updates.type ?? existingTransaction.type;
        const finalCategoryId =
            updates.category ?? existingTransaction.category;

        // 5. Validate Category ID
        if (!mongoose.isValidObjectId(finalCategoryId)) {
            return next(new AppError("Invalid category ID", 400));
        }

        // 6. Check if Category exists
        const existingCategory = await Category.findById(finalCategoryId);

        if (!existingCategory) {
            return next(new AppError("Category not found", 404));
        }

        // 7. Check Category Type
        if (existingCategory.type !== finalType) {
            return next(
                new AppError(
                    "Category type does not match transaction type",
                    400
                )
            );
        }

        // 8. Validate Payment Method if provided
        if (paymentMethod !== undefined) {
            if (!mongoose.isValidObjectId(paymentMethod)) {
                return next(
                    new AppError("Invalid payment method ID", 400)
                );
            }

            const existingPaymentMethod =
                await PaymentMethod.findById(paymentMethod);

            if (!existingPaymentMethod) {
                return next(
                    new AppError("Payment method not found", 404)
                );
            }
        }

        // 9. Update Transaction
        const updatedTransaction = await Transaction.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        )
            .populate("category", "name type")
            .populate("paymentMethod", "name");

        res.status(200).json({
            message: "Transaction updated successfully",
            data: updatedTransaction
        });

    } catch (error) {
        next(error);
    }
};

// Delete Transaction
const deleteTransaction = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate Transaction ID
        if (!mongoose.isValidObjectId(id)) {
            return next(new AppError("Invalid transaction ID", 400));
        }

        const deletedTransaction = await Transaction.findByIdAndDelete(id);

        if (!deletedTransaction) {
            return next(new AppError("Transaction not found", 404));
        }

        res.status(200).json({
            message: "Transaction deleted successfully",
            data: deletedTransaction
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTransaction,
    getTransactions,
    getTransactionById,
    updateTransaction,
    deleteTransaction
};
