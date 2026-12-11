
const errorMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    let status = err.status || "error";

    if (err.code === 11000) {
        statusCode = 409;
        status = "fail";

        const field = Object.keys(err.keyValue || {})[0];

        message = field
            ? `${field} already exists`
            : "Duplicate value already exists";
    }

    else if (err.name === "ValidationError") {
        statusCode = 400;
        status = "fail";

        message = Object.values(err.errors)
            .map(error => error.message)
            .join(", ");
    }

    else if (err.name === "CastError") {
        statusCode = 400;
        status = "fail";
        message = `Invalid value for ${err.path}`;
    }

    if (process.env.NODE_ENV === "development") {
        return res.status(statusCode).json({
            success: false,
            status,
            message,
            error: err,
            stack: err.stack
        });
    }

    // Production
    if (statusCode >= 500) {
        return res.status(500).json({
            success: false,
            status: "error",
            message: "Something went wrong"
        });
    }

    res.status(statusCode).json({
        success: false,
        status,
        message
    });
};

module.exports = errorMiddleware;

