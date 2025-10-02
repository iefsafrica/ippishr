import { useQuery } from "@tanstack/react-query";
import { getPendingEmployees } from "@/services/endpoints/employees/pendingEmployees";
import { PENDING_EMPLOYEES } from "@/services/constants/employment";
import { PendingEmployeesResponse } from "@/types/employees/pending-employees";

// Hook for all pending employees
export const usePendingEmployees = (page: number = 1, limit: number = 10) => {
  return useQuery<PendingEmployeesResponse, Error>({
    queryKey: [PENDING_EMPLOYEES, page, limit],
    queryFn: () => getPendingEmployees(page, limit),
  });
};
