const bcrypt = require('bcryptjs');
const { User, Examination, Referral } = require('../models');

exports.login = async (req, res) => {
    const { email, password } = req.body;
    console.log("👉 Giriş Denemesi - E-posta/Kullanıcı Adı:", email);
    try {
        const user = await User.findOne({ $or: [{ Email: email }, { Username: email }] });
        if (user) {
            const isMatch = user.PasswordHash.startsWith('$2b$') || user.PasswordHash.startsWith('$2a$') 
                ? await bcrypt.compare(password, user.PasswordHash)
                : password === user.PasswordHash;

            if (isMatch) {
                console.log(`✅ Giriş Başarılı!`);
                const userData = {
                    userId: user._id,
                    name: (user.FirstName && user.LastName) ? `${user.FirstName} ${user.LastName}` : (user.Username || 'Personel'),
                    role: user.Title || user.Role || 'Kullanıcı',
                    initials: (user.FirstName && user.LastName) ? `${user.FirstName[0]}${user.LastName[0]}`.toUpperCase() : (user.Username ? user.Username[0].toUpperCase() : 'P'),
                    permissions: user.Permissions ? JSON.parse(user.Permissions) : []
                };
                res.cookie('medtrack_user', JSON.stringify(userData), { maxAge: 86400000 }); // 1 day
                return res.redirect("/dashboard");
            }
        }
        console.log("❌ Hatalı e-posta/kullanıcı adı veya şifre denemesi.");
        return res.status(401).send(`
            <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
                <h3 style="color: #e74c3c;">Giriş Başarısız!</h3>
                <p>E-posta adresi / kullanıcı adı veya şifre hatalı.</p>
                <a href="/" style="color: #3498db; text-decoration: none; font-weight: bold;">Giriş Ekranına Dön</a>
            </div>
        `);
    } catch (error) {
        console.error("Sorgu hatası:", error.message);
        res.status(500).send("Veritabanı sorgusu sırasında bir hata oluştu.");
    }
};

exports.changePassword = async (req, res) => {
    const { userId, oldPassword, newPassword } = req.body;
    if (!userId || !oldPassword || !newPassword) {
        return res.status(400).json({ error: "Eksik bilgi gönderdiniz." });
    }
    try {
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ error: "Kullanıcı bulunamadı." });

        const isMatch = user.PasswordHash.startsWith('$2b$') || user.PasswordHash.startsWith('$2a$') 
            ? await bcrypt.compare(oldPassword, user.PasswordHash)
            : oldPassword === user.PasswordHash;

        if (!isMatch) return res.status(401).json({ error: "Mevcut şifreniz yanlış." });

        const salt = await bcrypt.genSalt(10);
        user.PasswordHash = await bcrypt.hash(newPassword, salt);
        await user.save();
        res.json({ message: "Şifreniz başarıyla güncellendi." });
    } catch (error) {
        console.error("Şifre güncelleme hatası:", error);
        res.status(500).json({ error: "Sunucu hatası: Şifre güncellenemedi." });
    }
};

exports.getUsers = async (req, res) => {
    try {
        const users = await User.find({}, '_id FirstName LastName Title Role Email Permissions');
        const formattedUsers = users.map(u => ({
            UserId: u._id,
            FirstName: u.FirstName,
            LastName: u.LastName,
            Title: u.Title,
            Role: u.Role,
            Email: u.Email,
            Permissions: u.Permissions
        }));
        res.json(formattedUsers);
    } catch (error) {
        console.error("GET /api/users Hatası:", error.message);
        res.status(500).json({ error: "Kullanıcılar getirilemedi." });
    }
};

exports.deleteUser = async (req, res) => {
    const { id } = req.params;
    try {
        await Examination.updateMany({ DoctorUserId: id }, { DoctorUserId: null });
        await Referral.updateMany({ DoctorUserId: id }, { DoctorUserId: null });
        await User.findByIdAndDelete(id);
        res.json({ message: "Kullanıcı başarıyla silindi." });
    } catch (error) {
        console.error("DELETE /api/users/:id Hatası:", error.message);
        res.status(500).json({ error: "Kullanıcı silinemedi." });
    }
};

exports.updatePermissions = async (req, res) => {
    const { id } = req.params;
    const { permissions } = req.body;
    try {
        const permissionsJson = permissions ? JSON.stringify(permissions) : null;
        await User.findByIdAndUpdate(id, { Permissions: permissionsJson });
        res.json({ message: "Yetkiler başarıyla güncellendi." });
    } catch (error) {
        console.error("PUT /api/users/:id/permissions Hatası:", error.message);
        res.status(500).json({ error: "Yetkiler güncellenemedi." });
    }
};

exports.register = async (req, res) => {
    const { fullName, email, password, title, permissions } = req.body;
    if (!fullName || !email || !password || !title) {
        return res.status(400).json({ error: "Lütfen tüm alanları doldurun." });
    }
    
    const nameParts = fullName.trim().split(' ');
    const lastName = nameParts.length > 1 ? nameParts.pop() : '';
    const firstName = nameParts.join(' ');

    try {
        const existingUser = await User.findOne({ Email: email });
        if (existingUser) return res.status(400).json({ error: "Bu e-posta adresi zaten kayıtlı." });

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const permissionsJson = permissions ? JSON.stringify(permissions) : null;

        const maxIdDoc = await User.findOne().sort({ _id: -1 });
        const newId = maxIdDoc ? maxIdDoc._id + 1 : 1;

        const newUser = new User({
            _id: newId,
            Username: email.split('@')[0],
            PasswordHash: passwordHash,
            FirstName: firstName,
            LastName: lastName,
            Role: title,
            Title: title,
            Email: email,
            IsActive: true,
            Permissions: permissionsJson,
            CreatedAt: new Date()
        });

        await newUser.save();
        res.status(201).json({ message: "Kullanıcı başarıyla oluşturuldu." });
    } catch (error) {
        console.error("POST /api/register Hatası:", error.message);
        res.status(500).json({ error: "Kullanıcı oluşturulurken bir hata oluştu." });
    }
};

// POST /api/invite-doctor
exports.inviteDoctor = async (req, res) => {
    const { FirstName, LastName, SicilNo, Email } = req.body;

    if (!FirstName || !LastName || !Email) {
        return res.status(400).json({ error: 'Ad, Soyad ve E-posta alanları zorunludur.' });
    }

    try {
        const { User, Invite } = require('../models');
        
        // Check if user already exists
        let user = await User.findOne({ Email: Email });
        if (user) {
            return res.status(400).json({ error: 'Bu e-posta adresi ile kayıtlı bir kullanıcı zaten mevcut.' });
        }

        // Generate ID
        const maxUser = await User.findOne().sort({ _id: -1 });
        const newUserId = maxUser ? maxUser._id + 1 : 1;

        // Create user with PENDING_INVITE
        const newUser = new User({
            _id: newUserId,
            Username: Email, // Default username as email
            FirstName: FirstName,
            LastName: LastName,
            SicilNo: SicilNo,
            Email: Email,
            Role: 'DOCTOR_ADMIN',
            Status: 'PENDING_INVITE',
            IsActive: false, // Wait until setup
            PasswordHash: 'PENDING_SETUP'
        });
        await newUser.save();

        // Create Invite Token
        const maxInvite = await Invite.findOne().sort({ _id: -1 });
        const newInviteId = maxInvite ? maxInvite._id + 1 : 1;

        const crypto = require('crypto');
        const token = crypto.randomUUID();
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours expiry

        const newInvite = new Invite({
            _id: newInviteId,
            UserId: newUserId,
            Token: token,
            ExpiresAt: expiresAt,
            IsUsed: false
        });
        await newInvite.save();

        // Send Email via Resend
        const RESEND_API_KEY = process.env.RESEND_API_KEY;
        if (RESEND_API_KEY) {
            const { Resend } = require('resend');
            const resend = new Resend(RESEND_API_KEY);
            const appUrl = process.env.APP_URL || 'http://localhost:8080';
            const setupLink = `${appUrl}/setup-password.html?token=${token}`;

            const senderEmail = process.env.RESEND_FROM_EMAIL || 'MedTrack <onboarding@resend.dev>';
            await resend.emails.send({
                from: senderEmail,
                to: Email,
                subject: 'MedTrack Hekim Davetiyesi',
                html: `
                    <h2>MedTrack Uygulamasına Davet Edildiniz</h2>
                    <p>Sayın Dr. ${FirstName} ${LastName},</p>
                    <p>Sisteme giriş yapabilmek ve şifrenizi belirlemek için aşağıdaki bağlantıya tıklayın:</p>
                    <p><a href="${setupLink}" style="padding:10px 15px; background-color:#4F46E5; color:white; text-decoration:none; border-radius:5px;">Şifremi Belirle</a></p>
                    <p>Bu bağlantı 24 saat boyunca geçerlidir.</p>
                `
            });
        } else {
            console.warn('RESEND_API_KEY is not set. Email not sent. Token:', token);
        }

        res.status(201).json({ message: 'Hekim başarıyla davet edildi. E-posta gönderildi.' });
    } catch (error) {
        console.error('inviteDoctor Error:', error);
        res.status(500).json({ error: 'Davet oluşturulurken bir hata oluştu.' });
    }
};

// POST /api/setup-password
exports.setupPassword = async (req, res) => {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
        return res.status(400).json({ error: 'Token ve yeni şifre gereklidir.' });
    }

    try {
        const { User, Invite } = require('../models');
        const bcrypt = require('bcryptjs');

        // Find invite
        const invite = await Invite.findOne({ Token: token, IsUsed: false });
        if (!invite) {
            return res.status(400).json({ error: 'Geçersiz veya kullanılmış davetiye.' });
        }

        if (new Date() > invite.ExpiresAt) {
            return res.status(400).json({ error: 'Bu davetiyenin süresi dolmuş.' });
        }

        // Find user
        const user = await User.findById(invite.UserId);
        if (!user) {
            return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
        }

        // Update password and status
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        user.PasswordHash = hashedPassword;
        user.Status = 'ACTIVE';
        user.IsActive = true;
        await user.save();

        // Mark invite as used
        invite.IsUsed = true;
        await invite.save();

        res.json({ message: 'Şifreniz başarıyla oluşturuldu. Artık giriş yapabilirsiniz.' });
    } catch (error) {
        console.error('setupPassword Error:', error);
        res.status(500).json({ error: 'Şifre oluşturulurken bir hata oluştu.' });
    }
};

// GET /api/invite-info (To get user details for the setup page)
exports.getInviteInfo = async (req, res) => {
    const { token } = req.query;
    if (!token) return res.status(400).json({ error: 'Token eksik.' });

    try {
        const { User, Invite } = require('../models');
        const invite = await Invite.findOne({ Token: token, IsUsed: false });
        
        if (!invite) return res.status(400).json({ error: 'Geçersiz veya kullanılmış davetiye.' });
        if (new Date() > invite.ExpiresAt) return res.status(400).json({ error: 'Bu davetiyenin süresi dolmuş.' });

        const user = await User.findById(invite.UserId);
        if (!user) return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });

        res.json({ FirstName: user.FirstName, LastName: user.LastName, Email: user.Email, SicilNo: user.SicilNo });
    } catch (error) {
        res.status(500).json({ error: 'Bilgiler alınamadı.' });
    }
};
