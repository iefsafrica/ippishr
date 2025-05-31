import { AwardDB } from './db';
import { Award, AwardInput } from './types';

export class AppError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export class AwardService {
  static async getAwards(query: any): Promise<Award[]> {
    try {
      return await AwardDB.getAwards(query);
    } catch (error) {
      throw new AppError('Failed to fetch awards', 500);
    }
  }

  static async getAwardById(id: string): Promise<Award> {
    try {
      const award = await AwardDB.getAwardById(id);
      if (!award) {
        throw new AppError('Award not found', 404);
      }
      return award;
    } catch (error) {
      throw error instanceof AppError ? error : new AppError('Failed to fetch award', 500);
    }
  }

  static async createAward(data: AwardInput): Promise<Award> {
    try {
      return await AwardDB.createAward(data);
    } catch (error) {
      throw new AppError('Failed to create award', 500);
    }
  }

  static async updateAward(id: string, data: Partial<AwardInput>): Promise<Award> {
    try {
      const award = await AwardDB.updateAward(id, data);
      if (!award) {
        throw new AppError('Award not found', 404);
      }
      return award;
    } catch (error) {
      throw error instanceof AppError ? error : new AppError('Failed to update award', 500);
    }
  }

  static async deleteAward(id: string): Promise<void> {
    try {
      await AwardDB.deleteAward(id);
    } catch (error) {
      throw error instanceof AppError ? error : new AppError('Failed to delete award', 500);
    }
  }
}
