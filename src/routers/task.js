const express = require('express');
const auth = require('../middleware/auth');
const Task = require('../models/task');
const router = new express.Router();


// Create a task
// app.post('/tasks', (req, res) => {
//   const task = new Task(req.body);
//   task.save().then(() => {
//     res.status(201).send(task);
//   }).catch((error) => {
//     res.status(400).send(error);
//   });
// })

router.post('/tasks',auth, async (req, res) => {

    const task = new Task({...req.body, owner: req.user._id});
    try {
      await task.save();
      res.status(201).send(task);
    } catch (error) {
      res.status(400).send(error);
    }
  })
  
  
  // Get all tasks
  // app.get('/tasks', (req, res) => {
  //   Task.find({}).then((tasks) => {
  //     res.send(tasks);
  //   }).catch((error) => {
  //     res.status(500).send(error);
  //   });
  // })
  
  // Get Task by query parameters
  // GET /tasks?completed=true
  // GET /tasks?limit=10&skip=20
  // GET /tasks?sortBy=createdAt:desc
  router.get('/tasks', auth, async (req, res) => {
    const match = {};
    const sort = {};
    if(req.query.completed){
      match.completed = req.query.completed === 'true';
    }
    if(req.query.sortBy){
      const parts = req.query.sortBy.split(':');
      sort[parts[0]] = parts[1] === 'desc' ? -1 : 1;
    }

    try {
      // await req.user.populate({path:'tasks',match, options:{limit:parseInt(req.query.limit), skip:parseInt(req.query.skip)}}).execPopulate();
      const tasks = await Task.find({owner: req.user._id, ...match}).limit(parseInt(req.query.limit)).skip(parseInt(req.query.skip)).sort(sort);
      res.send(tasks);
    } catch (error) {
      res.status(500).send(error);
    }
  })
  
  // Get a task by id
  // app.get('/tasks/:id', (req, res) => {
  //   Task.findById(req.params.id).then((task) => {
  //     res.send(task);
  //   }).catch((error) => {
  //     res.status(500).send(error);
  //   });
  // })  
  
  router.get('/tasks/:id',auth, async (req, res) => {
    try {
      const task = await Task.findOne({_id: req.params.id, owner: req.user._id});
      if (!task) {
        return res.status(404).send('Task not found');
      }
      res.send(task);
    } catch (error) {
      res.status(500).send(error);
    }
  })
  
  // Update a task
  router.patch('/tasks/:id',auth, async (req, res) => {
    const updates = Object.keys(req.body);
    const allowedUpdates = ['description', 'completed'];
    const isValidOperation = updates.every((update) => allowedUpdates.includes(update));
    if (!isValidOperation) {
      return res.status(400).send({ error: 'Invalid updates!' });
    }
  
    try {
      const task = await Task.findOne({_id: req.params.id, owner: req.user._id});
      if (!task) {
        return res.status(404).send('Task not found');
      }
      updates.forEach((update) => task[update] = req.body[update]);
      await task.save();
      res.send(task);
    } catch (error) {
      res.status(500).send(error);
    }
  })
  
  // Delete a task
  router.delete('/tasks/:id',auth, async (req, res) => {
    try {
      const task = await Task.findOneAndDelete({_id: req.params.id, owner: req.user._id});
      if (!task) {
        return res.status(404).send('Task not found');
      }
      res.send(task);
    } catch (error) {
      res.status(500).send(error);
    }
  })

  // Delete all tasks
  router.delete('/tasks',auth, async (req, res) => {
    try {
      await Task.deleteMany({owner: req.user._id});
      res.send();
    } catch (error) {
      res.status(500).send(error);
    }
  })
  

module.exports = router;