import { get } from "@/services/axios";
import { PendingEmployeesResponse } from "@/types/employees/pending-employees";


export const getPendingEmployees = async (
  page: number = 1,
  limit: number = 10
): Promise<PendingEmployeesResponse> => {
  const response = await get<PendingEmployeesResponse>(
    `/employees?status=pending&page=${page}&limit=${limit}`
  );
 // @ts-expect-error axios response mismatch
  return response.data;
 
};
