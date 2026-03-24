const mongoose = require('mongoose');

const uri = process.env.MONGODB_URL

mongoose.connect(uri)
  .then(() => {
      console.log('MongoDB Connected');
  })
  .catch((err) => {
      console.log('Error Found in Database', err);
  });
  