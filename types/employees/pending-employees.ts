export interface PendingEmployee {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  status: string; 
  join_date: string; 
}

export interface PendingEmployeesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PendingEmployeesResponse {
  success: boolean;
  data: {
    employees: PendingEmployee[];
    pagination: PendingEmployeesPagination;
  };
}

// New type for single employee response
export interface PendingEmployeeResponse {
  success: boolean;
  data: PendingEmployee;
}