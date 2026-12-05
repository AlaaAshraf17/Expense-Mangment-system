
const express = require("express");

const router = express.Router();

const {
    getDashboardSummary,
    getExpensesByCategory,
    getMonthlyStatistics,
    getRecentTransactions
} = require("../controllers/dashboardController");



router.get("/summary", getDashboardSummary);
router.get("/expenses-by-category", getExpensesByCategory);
router.get("/monthly-statistics", getMonthlyStatistics);
router.get("/recent-transactions", getRecentTransactions);

module.exports = router;
