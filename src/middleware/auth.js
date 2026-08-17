const { User } = require('../models');

// Middleware to protect routes based on role and active status
exports.requireRole = (allowedRoles) => {
    return async (req, res, next) => {
        try {
            // Get user cookie
            const cookieHeader = req.headers.cookie;
            if (!cookieHeader) {
                return res.status(401).json({ error: 'Yetkisiz erişim. Lütfen giriş yapın.' });
            }

            const cookies = Object.fromEntries(cookieHeader.split('; ').map(c => {
                const parts = c.split('=');
                return [parts[0], decodeURIComponent(parts.slice(1).join('='))];
            }));

            const userCookieStr = cookies['medtrack_user'];
            if (!userCookieStr) {
                return res.status(401).json({ error: 'Yetkisiz erişim. Kullanıcı oturumu bulunamadı.' });
            }

            const userData = JSON.parse(userCookieStr);
            const userId = userData.userId;

            // Verify with DB
            const user = await User.findById(userId);
            
            if (!user) {
                return res.status(401).json({ error: 'Geçersiz oturum. Kullanıcı bulunamadı.' });
            }

            if (user.Status !== 'ACTIVE' && user.IsActive !== true) {
                // Backward compatibility if IsActive is true but Status is not set to ACTIVE
                if (!(user.Status == null && user.IsActive === true)) {
                    return res.status(403).json({ error: 'Hesabınız aktif değil veya pasife alınmış.' });
                }
            }

            // If allowedRoles is provided and not empty, check the role
            if (allowedRoles && allowedRoles.length > 0) {
                // Accept the old roles temporarily if needed, but primarily check the new Role field
                // DOCTOR_ADMIN, SYSTEM_ADMIN, HEALTH_STAFF
                const userRole = user.Role || 'HEALTH_STAFF'; 
                
                if (!allowedRoles.includes(userRole)) {
                    return res.status(403).json({ error: 'Bu işlemi yapmak için yetkiniz bulunmuyor.' });
                }
            }

            // Store user in req for later use
            req.user = user;
            next();
        } catch (error) {
            console.error('Yetkilendirme hatası:', error);
            res.status(500).json({ error: 'Sunucu hatası. Yetkilendirme yapılamadı.' });
        }
    };
};
