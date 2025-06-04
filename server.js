import express from "express";
import cors from 'cors';
import { config } from "dotenv";
import cookieParser from 'cookie-parser';
import bodyParser from 'body-parser';
import http from 'http'; 
config()

const app = express()
const server = http.createServer(app); 


//DB
import './connection/db.js';

// CORS setup
const allowedOrigins = [
    process.env.CLIENT_URL,
];

const corsOptions = {
    origin: function (origin, callback) {
        console.log('URL ORIGIN', origin);
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS', 'ORIGIN>', origin));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
};
app.use(cors(corsOptions));


//EXPRESS MIDDLEWARE
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

//GENERAL ROUTES IMPORT
import TaskRoute from './routes/task.routes.js'; 

//GENERAL ROUTES ENDPOINT
app.use('/api/task', TaskRoute)


app.get('/', (req, res) => {
    try {
        return sendResponse(res, 200, true, 'Home get req')
    } catch (error) {
        console.log('BASE ENDPOINT ERROR', error)
        return sendResponse(res, 500, false, 'Home get error')
    }
})

const PORT = process.env.PORT || 9000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});