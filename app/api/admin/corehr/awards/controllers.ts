import { Request, Response, NextFunction } from 'express';
import { AwardService, AppError } from './services';
export async function getAwards(req: Request, res: Response, next: NextFunction) {
  try {
    const awards = await AwardService.getAwards(req.query);
    res.json(awards);
  } catch (error) {
    next(error instanceof AppError ? error : new AppError('Failed to fetch awards', 500));
  }
}

export async function getAwardById(req: Request, res: Response, next: NextFunction) {
  try {
    const award = await AwardService.getAwardById(req.params.id);
    res.json(award);
  } catch (error) {
    next(error instanceof AppError ? error : new AppError('Failed to fetch award', 500));
  }
}

export async function createAward(req: Request, res: Response, next: NextFunction) {
  try {
    const award = await AwardService.createAward(req.body);
    res.status(201).json(award);
  } catch (error) {
    next(error instanceof AppError ? error : new AppError('Failed to create award', 500));
  }
}

export async function updateAward(req: Request, res: Response, next: NextFunction) {
  try {
    const award = await AwardService.updateAward(req.params.id, req.body);
    res.json(award);
  } catch (error) {
    next(error instanceof AppError ? error : new AppError('Failed to update award', 500));
  }
}

export async function deleteAward(req: Request, res: Response, next: NextFunction) {
  try {
    await AwardService.deleteAward(req.params.id);
    res.json({ message: 'Award deleted successfully' });
  } catch (error) {
    next(error instanceof AppError ? error : new AppError('Failed to delete award', 500));
  }
}
