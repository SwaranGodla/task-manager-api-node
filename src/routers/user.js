const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const User = require('../models/user');
const Task = require('../models/task');
const auth = require('../middleware/auth');
const { sendWelcomeEmail, sendCancelationEmail } = require('../email/account');
const router = new express.Router();


// Create a user
// app.post('/users', (req, res) => {
//   const user = new User(req.body);
//   user.save().then(() => {
//     res.status(201).send(user);
//   }).catch((error) => {
//     res.status(400).send(error);
//   });
// })

router.post('/users', async (req, res) => {
    const user = new User(req.body);
    try {
        await user.save();
        sendWelcomeEmail(user.email, user.name);
        const token = await user.generateAuthToken();
        res.status(201).send({ user, token });
    } catch (error) {
        res.status(400).send(error);
    }
})


// Login a user
router.post('/users/login', async (req, res) => {
    try {
        const user = await User.findByCredentials(req.body.email, req.body.password);
        const token = await user.generateAuthToken();

        res.send({ user, token });
        // res.send({ user, token });
    } catch (error) {
        res.status(400).send(error);
    }
})

// Logout a user
router.post('/users/logout', auth, async (req, res) => {
    try {
        req.user.tokens = req.user.tokens.filter((token) => token.token !== req.token);
        await req.user.save();
        res.send({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).send(error);
    }
})

// Logout all users
router.post('/users/logoutAll', auth, async (req, res) => {
    try {
        req.user.tokens = [];
        await req.user.save();
        res.send({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).send(error);
    }
})

// Get a user by id
// router.get('/users/:id', auth,async (req, res) => {
//     try {
//         const user = await User.findById(req.params.id);
//         res.send(user);
//     } catch (error) {
//         res.status(500).send(error);
//     }
// })

// Get all users
// app.get('/users', (req, res) => {
//   User.find({}).then((users) => {
//     res.send(users);
//   }).catch((error) => {
//     res.status(500).send(error);
//   });
// })

router.get('/users/me', auth, async (req, res) => {
    try {
        // const user = await User.find({_id: req.user._id});
        res.send(req.user);
    } catch (error) {
        res.status(500).send(error);
    }
})


// Get a user by id
// app.get('/users/:id', (req, res) => {
//   User.findById(req.params.id).then((user) => {
//     res.send(user);
//   }).catch((error) => {
//     res.status(500).send(error);
//   });
// })

router.get('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        res.send(user);
    } catch (error) {
        res.status(500).send(error);
    }
})

// Update a user
router.patch('/users/me', auth, async (req, res) => {

    const updates = Object.keys(req.body);
    const allowedUpdates = ['name', 'email', 'password', 'age'];
    const isValidOperation = updates.every((update) => allowedUpdates.includes(update));
    if (!isValidOperation) {
        return res.status(400).send({ error: 'Invalid updates!' });
    }

    try {
        updates.forEach((update) => req.user[update] = req.body[update]);
        await req.user.save();
        res.send(req.user);
    } catch (error) {
        res.status(500).send(error);
    }
})

// Delete a user
router.delete('/users/me', auth, async (req, res) => {
    try {
        console.log('Deleting user: '+ req.user._id);
        
        // Delete all tasks owned by the user first
        await Task.deleteMany({ owner: req.user._id });
        console.log('Tasks deleted for user:', req.user._id);
        
        // Then delete the user using deleteOne (which triggers pre middleware)
        await req.user.deleteOne();
        console.log('User deleted:', req.user._id);
        sendCancelationEmail(req.user.email, req.user.name);
        res.send(req.user);
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).send(error);
    }
})

// Upload a profile picture allow only jpg, jpeg, png
const upload = multer({
    // dest: 'avatars',
    limits: {
        fileSize: 1000000
    },
    fileFilter(req, file, cb) {
        if(!file.originalname.match(/\.(jpg|jpeg|png)$/)){
            return cb(new Error('Please upload a JPG, JPEG, or PNG file'));
        }
        cb(undefined, true);
    }
})

const errorMiddleware = (err, req, res, next) => {
    res.status(500).send({ error: err.message });
}

// Upload a profile picture and convert to png
router.post('/users/me/avatar',auth, upload.single('avatar'), async (req, res) => {
    // req.user.avatar = req.file.buffer;
    const buffer = await sharp(req.file.buffer).resize({ width: 250, height: 250 }).png().toBuffer();
    req.user.avatar = buffer;
    await req.user.save();
    res.send();
},(error, req, res, next) => {
    res.status(400).send({ error: error.message });
})

// Delete a profile picture
router.delete('/users/me/avatar', auth, async (req, res) => {
    req.user.avatar = undefined;
    await req.user.save();
    res.send();
})

// Upload a profile picture and convert to png
router.get('/users/:id/avatar', auth, async (req, res) => {
   try {
    const user = await User.findById(req.params.id);
    if(!user || !user.avatar){
        throw new Error('User not found or no avatar');
    }
    res.set('Content-Type', 'image/png');
    res.send(user.avatar);
   } catch (error) {
    res.status(500).send(error);
   }
   
})

module.exports = router;