import { get, put } from "@/services/axios";
import { 
  PendingEmployeesResponse, 
  PendingEmployeeResponse,
  AllDocumentsResponse
} from "@/types/employees/pending-employees";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export const getPendingEmployees = async (
  page: number = 1,
  limit: number = 10
): Promise<PendingEmployeesResponse> => {
  const { data } = await get<PendingEmployeesResponse>(
    `${BASE_URL}/api/admin/employees?status=pending&page=${page}&limit=${limit}`
  );
  // @ts-expect-error axios response mismatch
  return data;
};


export const updateEmployeeStatus = async (
  id: string,
  status: string
): Promise<PendingEmployeeResponse> => {
  const { data } = await put<PendingEmployeeResponse>(
    `${BASE_URL}/api/admin/employees/${id}`,
    { status }
  );
  // @ts-expect-error axios response mismatch
  return data;
};

export const getAllDocuments = async (): Promise<AllDocumentsResponse> => {
  const { data } = await get<AllDocumentsResponse>(
    `${BASE_URL}/api/admin/documents/all`
  );
  // @ts-expect-error axios response mismatch
  return data;
};
