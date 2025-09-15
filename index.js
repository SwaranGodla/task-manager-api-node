const express = require('express')
require('dotenv').config({ path: './config/dev.env' })
require('./src/db/mongoose')
// const User = require('./src/models/user')
// const Task = require('./src/models/task')
const userRouter = require('./src/routers/user')
const taskRouter = require('./src/routers/task')

const app = express()
// const port = 3000
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(userRouter);
app.use(taskRouter);


app.listen(port, () => {
  console.log(`Task app listening on port ${port}`)
})
