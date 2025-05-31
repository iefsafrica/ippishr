

import * as Complaint from './models/complaint.js';




export const getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.getAllComplaints();
        res.status(200).json({
            status: 'success',
            data: {
                complaints
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve complaints',
            error: error.message
        });
    }
}


export const getComplaintById = async (req, res) => {

    const { id } = req.params;
    try {
        const complaint = await Complaint.getComplaintDetails(id);
        if (!complaint) {
            return res.status(404).json({
                status: 'error',
                message: 'Complaint not found'
            });
        }
        res.status(200).json({
            status: 'success',
            data: {
                complaint
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: 'Failed to retrieve complaint details',
            error: error.message
        });
    }



}