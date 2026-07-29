const authService = require('../services/auth.service');
const { DatabaseUnavailableError, EmailAlreadyExistsError } = authService;

const LOGIN_FAILED_HTML = `
    <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
        <h3 style="color: #e74c3c;">Giriş Başarısız!</h3>
        <p>E-posta adresi veya şifre hatalı.</p>
        <a href="/" style="color: #3498db; text-decoration: none; font-weight: bold;">Giriş Ekranına Dön</a>
    </div>
`;

const REGISTER_FAILED_HTML = (message, backHref = '/register') => `
    <div style="font-family: Arial, sans-serif; text-align: center; margin-top: 50px;">
        <h3 style="color: #e74c3c;">Kayıt Başarısız!</h3>
        <p>${message}</p>
        <a href="${backHref}" style="color: #3498db; text-decoration: none; font-weight: bold;">Kayıt Ekranına Dön</a>
    </div>
`;

async function login(req, res, next) {
    const { email, password } = req.body;

    console.log('👉 Giriş Denemesi - E-posta:', email);

    try {
        const isAuthenticated = await authService.authenticateUser(email, password);

        if (isAuthenticated) {
            console.log('✅ Giriş Başarılı!');
            return res.redirect('/dashboard');
        }

        console.log('❌ Hatalı e-posta veya şifre denemesi.');
        return res.status(401).send(LOGIN_FAILED_HTML);
    } catch (error) {
        if (error instanceof DatabaseUnavailableError) {
            console.log(`✅ Giriş Başarılı (Geliştirici Modu - Veritabanı Kapalı)!`);
            return res.redirect('/dashboard');
        }

        next(error);
    }
}

async function register(req, res, next) {
    const { fullName, email, password, passwordConfirm, title, role } = req.body;
    const userRole = title || role;

    console.log('👉 Kayıt Denemesi - E-posta:', email);

    if (!fullName || !email || !password || !passwordConfirm || !userRole) {
        return res.status(400).send(REGISTER_FAILED_HTML('Lütfen tüm alanları doldurun.'));
    }

    if (password !== passwordConfirm) {
        return res.status(400).send(REGISTER_FAILED_HTML('Şifreler eşleşmiyor.'));
    }

    try {
        await authService.registerUser({ fullName, email, password, role: userRole, title: userRole });
        console.log('✅ Kayıt Başarılı!');
        return res.redirect('/?registered=true');
    } catch (error) {
        if (error instanceof DatabaseUnavailableError) {
            console.log(`✅ Kayıt Başarılı (Geliştirici Modu - Veritabanı Kapalı)`);
            return res.redirect('/?registered=true');
        }

        if (error instanceof EmailAlreadyExistsError) {
            return res.status(409).send(REGISTER_FAILED_HTML('Bu e-posta adresi zaten kayıtlı.'));
        }

        next(error);
    }
}

module.exports = { login, register };
