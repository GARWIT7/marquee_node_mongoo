const mongoose = require('mongoose')

let usersSchema = new mongoose.Schema({
    user_name : {
        type: String   
    },
    user_email : {
        type: String    
    },
    user_password : {
        type: String
    },
    role : {
        type: String
    }
})


const User = mongoose.model("User", usersSchema);
module.exports = User;
