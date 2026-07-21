function errorHandler(err, req, res, next) {
    console.error('❌ İstek hatası:', err.message);

    if (res.headersSent) {
        return next(err);
    }

    res.status(err.statusCode || 500).send(
        err.exposeMessage || 'Sunucu hatası oluştu. Lütfen daha sonra tekrar deneyin.'
    );
}

module.exports = errorHandler;
