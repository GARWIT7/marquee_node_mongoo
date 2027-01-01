const mongoose = require("mongoose");

const hostelSchema = new mongoose.Schema({
    hostel_name: {
        type: String,
        required: true
    },
    hostel_email: {
        type: String,
        required: true,
        unique: true
    },
    hostel_password: {
        type: String,
        required: true
    }
});




const Hostel = mongoose.model("Hostel", hostelSchema);
module.exports = Hostel;