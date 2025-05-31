





import { Router } from 'express';
import { getAllComplaints, getComplaintById } from '../complaincontroller.js/complaincontroller';

const router = Router();


router.get('/', getAllComplaints );
router.get('/:id', getComplaintById);