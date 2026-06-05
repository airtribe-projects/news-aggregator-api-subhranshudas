require('dotenv').config();

const express = require('express');
const userRoute = require('./routes/user.route');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/users', userRoute);

module.exports = app;