const mongoose = require("mongoose");

const hostelSchema = new mongoose.Schema({
    hostel_name: {
        type: String,
       
    },
    hostel_email: {
        type: String,
       
        unique: true
    },
    hostel_password: {
        type: String,
       
    },
    role: {
        type: String,
    },
    rector: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
          }
});




const Hostel = mongoose.model("Hostel", hostelSchema);
module.exports = Hostel;