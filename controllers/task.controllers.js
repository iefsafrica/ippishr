import TaskModel from "../model/Task.js"
import { sendResponse } from "../utils/utils.js"

export async function getTasks(req, res) {
    // Destructure query parameters with default values
    const { limit = 10, page = 1 } = req.query;

    // Convert limit and page to integers
    const parsedLimit = parseInt(limit);
    const parsedPage = parseInt(page);

    // Validate query parameters
    if (isNaN(parsedLimit) || isNaN(parsedPage)) {
        return sendResponse(res, 400, false, 'Limit and page must be valid numbers');
    }

    try {
        const tasks = await TaskModel.find()
            .skip((parsedPage - 1) * parsedLimit)
            .limit(parsedLimit)
            .sort({ createdAt: -1 }); // Optional: latest first

        const totalTasks = await TaskModel.countDocuments();
        const totalPages = Math.ceil(totalTasks / parsedLimit);

        return sendResponse(res, 200, true, {
            tasks,
            pagination: {
                totalTasks,
                totalPages,
                currentPage: parsedPage,
                limit: parsedLimit
            }
        }, 'Tasks fetched successfully');
    } catch (error) {
        console.error("UNABLE TO GET TASKS", error);
        return sendResponse(res, 500, false, 'Unable to get tasks');
    }
}

export async function getTask(req, res) {
   const { id } = req.params
   if(!id) return sendResponse(res, 400, false, null, 'Task Id is required')
   try {
        const getATask = await TaskModel.findOne({ id })
        if(!getATask) return sendResponse(res, 404, false, null, 'Task not foun')

        sendResponse(res, 200, true, getATask, 'Task Fetched success')
   } catch (error) {
        sendResponse(res, 500, false, null, 'Unable to get task')
   }
}