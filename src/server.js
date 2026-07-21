const createApp = require('./app');
const env = require('./config/env');

const app = createApp();

app.listen(env.port, () => {
    console.log(`Sunucu http://localhost:${env.port} portunda yerel olarak başlatıldı.`);
});
