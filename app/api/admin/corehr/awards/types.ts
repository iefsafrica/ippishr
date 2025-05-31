export interface Award {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  awardType: string;
  giftItem: string;
  cashPrice: number;
  awardDate: Date;
  description: string;
  status: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface AwardInput extends Omit<Award, 'id' | 'createdAt' | 'updatedAt'> {}
