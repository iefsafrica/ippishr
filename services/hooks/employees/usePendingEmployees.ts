import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  getPendingEmployees, 
  updateEmployeeStatus 
} from "@/services/endpoints/employees/pendingEmployees";
import { PENDING_EMPLOYEES } from "@/services/constants/employment";
import { 
  PendingEmployeesResponse, 
  PendingEmployeeResponse 
} from "@/types/employees/pending-employees";

// Hook to fetch pending employees
export const usePendingEmployees = (page: number = 1, limit: number = 10) => {
  return useQuery<PendingEmployeesResponse, Error>({
    queryKey: [PENDING_EMPLOYEES, page, limit],
    queryFn: () => getPendingEmployees(page, limit),
  });
};

// Hook to update employee status
export const useUpdateEmployeeStatus = () => {
  return useMutation<PendingEmployeeResponse, Error, { id: string; status: string }>({
    mutationFn: ({ id, status }) => updateEmployeeStatus(id, status),
  });
};
