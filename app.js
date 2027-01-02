const express = require('express')
// const fs = require('fs')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const cookieparser = require('cookie-parser')
const mongoose = require('mongoose')
const userschema = require('./models/usersSchema.js')
const hostelschema = require('./models/hostelSchema.js');

// all file reads 
// const users = fs.readFileSync('database/users.json','utfa-8')

// all predefines 
const chabi = "thisismychabi"
const server = express(); 


server.use(express.json({ limit: '100kb' }));
server.use(express.urlencoded({ extended: true }));
server.use(cookieparser())
server.set('view engine','ejs')


// all get routes for file render
server.get('/admin-register',(req,res)=>{
    res.render('AdminRegisterpage.ejs')
})

server.get('/common-login',(req,res)=>{
    res.render('commonloginpage.ejs')
})

server.get('/superadminpage', async (req, res) => {

    let allrector = await userschema.find({
        role: 'ractor'
    });

    res.render('superadminpage.ejs', { allrector });

});

server.get('/ractoradminpage',(req,res)=>{
    res.render('ractoradminpage.ejs')
})
server.get('/studentadminpage',(req,res)=>{
    res.render('studentadminpage.ejs')
})
server.get('/hostel-register',(req,res)=>{
    res.render('hosteladminpage.ejs')
})

server.get('/hosteladminpage', (req, res) => {
    res.render('hostelhome.ejs');
});

server.get('/home',async (req,res)=>{
let allusers = await userschema.findOne({user_name: 'admin01'})
console.log(allusers)
res.render('home.ejs',{allusers})
});


// all post routes 
server.post('/admin-registration',async (req,res)=>{
    // const currentadmin = JSON.parse(users).find(ad => ad.user_email = req.body.adminemail)
    // if(currentadmin != undefined){
    //    res.send('you are already registerd')
    // }else{
    //  let userarr = JSON.parse(users)
        let hash = bcrypt.hashSync(req.body.adminpassword,6)



let newuser = new userschema({
            // user_id : userarr.length +1 , 
            user_name: req.body.adminname,
            user_email : req.body.adminemail,
            user_password : hash,
            role: 'admin'
        })

   await   newuser.save();

   





        res.send('Congratulations! You are Registered!!! ') 
    // }

})

// server.post('/hostel-registration',async (req,res)=>{
//     let hash = bcrypt.hashSync(req.body.hostelpassword,6)

//   let newhostel = new hostelschema({
//     hostel_name: req.body.hostelname,
//     hostel_email: req.body.hostelemail,
//     hostel_password: hash
// });

// await newhostel.save();

//     res.send('Congratulations! You are Registered!!! ') 
// })


server.post('/hostel-registration', async (req, res) => {

    let existinghostel = await hostelschema.findOne({
        hostel_email: req.body.hostelemail
    })
    if (existinghostel != undefined) {
        return res.send('Hostel already registered')
    }
    if (req.body.rectorid) {
        if (!mongoose.isValidObjectId(req.body.rectorid)) {
            return res.send('Invalid rector ID')
        }
        let rector = await userschema.findOne({
            _id: req.body.rectorid,
            role: 'ractor'
        })
        if (!rector) {
            return res.send('Rector not found')
        }
    }

    let hash = bcrypt.hashSync(req.body.hostelpassword, 12)
    let newhostel = new hostelschema({
        hostel_name: req.body.hostelname,
        hostel_email: req.body.hostelemail,
        hostel_password: hash,
        role: 'hostel',
        rector: req.body.rectorid || undefined
    })

    await newhostel.save()
    res.send('Congratulations! You are Registered!!!')
})




// server.post('/superadminpage',async (req,res)=>{
//     let allrector = await userschema.find({role: 'ractor'})
//     res.render('superadminpage.ejs',{allrector})
// });  





server.post('/rector-registration', async (req, res) => {

    let existingrector = await userschema.findOne({
        user_email: req.body.rectoremail
    })

    if (existingrector != undefined) {
        return res.send('Rector already registered')
    }

    let hash = bcrypt.hashSync(req.body.rectorpassword, 12)

    let newrector = new userschema({
        user_name: req.body.rectorname,
        user_email: req.body.rectoremail,
        user_password: hash,
        role: 'ractor'
    })

    await newrector.save()

    res.redirect('/superadminpage')
})







server.post('/common-login',async (req,res)=>{
    // checking if user exists or not 
    if(req.body.loginrole == "hostel"){
        let currhostel = await hostelschema.findOne({hostel_email: req.body.loginemail})
        if(currhostel != undefined){
            let compare = bcrypt.compareSync(req.body.loginpassword, currhostel.hostel_password)
            if(compare == true){
                let token = jwt.sign({email: currhostel.hostel_email, role: 'hostel'},chabi,{expiresIn : '1d'})
                    res.cookie('jwttoken',token,{maxAge: 50000,httpOnly: true})
                    res.redirect('/hosteladminpage')
                }else{
                res.send('Invalid password')
            }
        
        }else{
            res.send('no hostels found !!')
        }
    }else{
       let curruser = await userschema.findOne({
    user_email: req.body.loginemail
});
        if(curruser != undefined){
            let compare = bcrypt.compareSync(req.body.loginpassword, curruser.user_password)
            if(compare == true){
                let token = jwt.sign({email: curruser.user_email, role: curruser.role},chabi,{expiresIn : '1d'})
                    res.cookie('jwttoken',token,{maxAge: 50000,httpOnly: true})
                    
                    if(curruser.role == 'admin'){
                    res.redirect('/superadminpage')

                    }else if(curruser.role =='ractor'){
                    res.redirect('/ractoradminpage')

                    }else if(curruser.role == 'student'){
                    res.redirect('/studentadminpage')

                    }
                    
                }else{
                res.send('Invalid password')
            }
        
        }else{
            res.send('no User found !!')
        }  
    }


})




mongoose.connect('mongodb://localhost:27017/aazaad_hms_db').then((err,data)=>{
    console.log("database is connected to your server sucessfully")
server.listen(5000,()=>{
    console.log("server is fired up!!!")
})

});

