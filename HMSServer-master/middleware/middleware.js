const getClientIp = (req) => {
    const xForwardedFor = req.headers['x-forwarded-for'];
    const clientIp = xForwardedFor ? xForwardedFor.split(',')[0] : req.socket.remoteAddress;
    return clientIp || 'Unknown IP';
};

module.exports = { getClientIp };
