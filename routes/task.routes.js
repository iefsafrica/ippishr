import express from 'express'
import * as controllers from '../controllers/task.controllers.js'
const router = express.Router()

router.get('/tasks', controllers.getTasks)
router.get('/task/:id', controllers.getTask)



export default router