const { BlobServiceClient } = require('@azure/storage-blob');
const path = require('path');
const fs = require('fs');

const AZURE_STORAGE_CONNECTION_STRING = process.env.AZURE_STORAGE_CONNECTION_STRING;
let blobServiceClient;
let containerClient;

if (AZURE_STORAGE_CONNECTION_STRING) {
    try {
        blobServiceClient = BlobServiceClient.fromConnectionString(AZURE_STORAGE_CONNECTION_STRING);
        containerClient = blobServiceClient.getContainerClient('pdf');
        console.log("☁️ Azure Blob Storage (Storage Module) bağlandı.");
    } catch (err) {
        console.error("Azure Blob bağlanamadı:", err.message);
    }
}

const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

async function uploadFileToStorage(file) {
    const documentName = file.originalname;
    if (containerClient) {
        try {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            const ext = path.extname(documentName);
            const blobName = `${uniqueSuffix}${ext}`;
            const blockBlobClient = containerClient.getBlockBlobClient(blobName);
            
            await blockBlobClient.uploadData(file.buffer, {
                blobHTTPHeaders: { blobContentType: file.mimetype }
            });
            return blockBlobClient.url;
        } catch (error) {
            console.error('Azure yükleme hatası, yerele dönülüyor:', error.message);
        }
    }
    
    // Yerel Fallback
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(documentName);
    const originalNameSanitized = path.basename(documentName, ext).replace(/[^a-zA-Z0-9_\-]/g, '_');
    const localFileName = `${uniqueSuffix}_${originalNameSanitized}${ext}`;
    const fullLocalPath = path.join(uploadsDir, localFileName);
    
    fs.writeFileSync(fullLocalPath, file.buffer);
    return `/uploads/${localFileName}`;
}

module.exports = { uploadFileToStorage };
