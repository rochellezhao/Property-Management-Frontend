export interface Property {
  property_id: number;
  name: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  property_type: string;
  tenant_name?: string | null;
  monthly_rent: number;
}

export interface Income {
  income_id: number;
  property_id: number;
  amount: number;
  date: string;
  description?: string | null;
}

export interface Expense {
  expense_id: number;
  property_id: number;
  amount: number;
  date: string;
  category: string;
  vendor?: string | null;
  description?: string | null;
}

export interface PropertyCreate {
  property_id: number;
  name: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  property_type: string;
  tenant_name?: string | null;
  monthly_rent: number;
}

export interface IncomeCreate {
  income_id: number;
  amount: number;
  date: string;
  description?: string | null;
}

export interface ExpenseCreate {
  expense_id: number;
  amount: number;
  date: string;
  category: string;
  vendor?: string | null;
  description?: string | null;
}
