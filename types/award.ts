export interface Award {
  id: number
  award_name: string
  employee_id: number
  employee_name: string
  company: string
  department: string
  award_date: string
  gift?: string
  cash_price?: number
  description?: string
  created_at: string
  updated_at: string
}

export interface AwardFormData {
  award_name: string
  employee_id: number
  employee_name: string
  company: string
  department: string
  award_date: string
  gift?: string
  cash_price?: string
  description?: string
}
