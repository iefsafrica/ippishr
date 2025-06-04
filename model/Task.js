import mongoose from "mongoose";

const TaskSchema = new mongoose.Schema({
    id: {
        type: String,
        required: [ true, 'Task ID is required'],
        unique: [ true, 'Task Id must be unique' ]
    },
    name: {
        type: String,
        required: [ true, 'Task Name is required'],
    },
    project: {
        type: String
    },
    assignedTo: {
        type: String
    },
    dueDate: {
        type: Date
    },
    status: {
        type: String,
        default: 'pending',
        enum: [ 'completed', 'pending']
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    priority: {
        type: String,
        enum: ['high', 'medium', 'low']
    },
},
{ timestamps: true }
)

const TaskModel = mongoose.model('task', TaskSchema)
export default TaskModel