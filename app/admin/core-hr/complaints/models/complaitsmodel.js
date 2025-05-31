import db from '../../../../../config/database.js';



export const getAllComplaints = async () => {
    const [rows] = await db.query('SELECT * FROM complaints');
    return rows;
  };
  
  export const getComplaintDetails = async (id) => {
    const [[complaint]] = await db.query('SELECT * FROM complaints WHERE id = ?', [id]);
    const [documents] = await db.query('SELECT * FROM complaint_documents WHERE complaint_id = ?', [id]);
    const [comments] = await db.query('SELECT * FROM complaint_comments WHERE complaint_id = ?', [id]);
    return { ...complaint, documents, comments };
  };

  export const createComplaint = async (data) => {
    const {
      id, employee_id, employee_name, employee_avatar, department, title,
      description, status, priority, date_submitted, assigned_to,
      assigned_to_id, last_updated
    } = data;
  
    await db.query(
      `INSERT INTO complaints 
       (id, employee_id, employee_name, employee_avatar, department, title, description,
        status, priority, date_submitted, assigned_to, assigned_to_id, last_updated)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, employee_id, employee_name, employee_avatar, department, title, description,
       status, priority, date_submitted, assigned_to, assigned_to_id, last_updated]
    );
  };