const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const path = require('path');
const app = express();

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect('mongodb://localhost:27017/qrcodeDB', {
   useNewUrlParser: true,
   useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch((err) => console.error('MongoDB connection error:', err));

const qrCodeSchema = new mongoose.Schema({
   username: String,
   password: String,
});
const QrCode = mongoose.model('QrCode', qrCodeSchema);

app.get('/', (req, res) => {
   res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/save', async (req, res) => {
   try {
      const { username, password } = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);
      const newQrCode = new QrCode({ username, password: hashedPassword });
      await newQrCode.save();
      res.send({ message: 'QR code data saved successfully!' });
   } catch (error) {
      res.status(500).send({ message: 'Error saving QR code data' });
   }
});

app.get('/get', async (req, res) => {
   try {
      const qrCodes = await QrCode.find();
      res.send(qrCodes);
   } catch (error) {
      res.status(500).send({ message: 'Error retrieving QR code data' });
   }
});

const port = 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
