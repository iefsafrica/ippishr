
import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { AwardInput } from './types';

const awardSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  employeeName: z.string().min(1, 'Employee Name is required'),
  department: z.enum([
    'Finance',
    'Human Resources',
    'Information Technology',
    'Customer Service',
    'Sales',
    'Operations',
    'Legal'
  ], { errorMap: () => ({ message: 'Invalid department' }) }),
  awardType: z.enum([
    'Employee of the Month',
    'Long Service Award',
    'Innovation Award',
    'Customer Excellence Award',
    'Sales Champion',
    'Leadership Award'
  ], { errorMap: () => ({ message: 'Invalid award type' }) }),
  giftItem: z.string().min(1, 'Gift Item is required'),
  cashPrice: z.number().min(0, 'Cash Price must be a non-negative number'),
  awardDate: z.coerce.date({ errorMap: () => ({ message: 'Invalid date format' }) }),
  description: z.string().min(1, 'Description is required'),
  status: z.enum(['Pending', 'Approved', 'Rejected'], { errorMap: () => ({ message: 'Invalid status' }) })
});

export const validateAward = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = req.body as AwardInput;
    await awardSchema.parseAsync(data);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.errors });
    }
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};
