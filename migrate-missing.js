require('dotenv').config();
const sql = require('mssql');
const mongoose = require('mongoose');
const models = require('./src/models');

const dbConfig = {
    user: "medtrackadm", // Assuming old credentials are lost, wait I don't have the old credentials since I removed them from .env!
};
