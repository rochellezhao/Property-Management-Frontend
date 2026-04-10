import { Property, Income, Expense, PropertyCreate, IncomeCreate, ExpenseCreate } from '../types';

const BASE_URL = 'https://property-management-api-211379232590.us-central1.run.app';

export const api = {
  // Properties
  getProperties: async (): Promise<Property[]> => {
    const res = await fetch(`${BASE_URL}/properties`);
    if (!res.ok) throw new Error('Failed to fetch properties');
    return res.json();
  },

  getProperty: async (id: number): Promise<Property> => {
    const res = await fetch(`${BASE_URL}/properties/${id}`);
    if (!res.ok) throw new Error('Failed to fetch property');
    return res.json();
  },

  createProperty: async (data: PropertyCreate): Promise<Property> => {
    const res = await fetch(`${BASE_URL}/properties`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create property');
    return res.json();
  },

  searchPropertiesByType: async (type: string): Promise<Property[]> => {
    const res = await fetch(`${BASE_URL}/properties/type/${type}`);
    if (!res.ok) throw new Error('Failed to search properties by type');
    return res.json();
  },

  searchPropertiesByCity: async (city: string): Promise<Property[]> => {
    const res = await fetch(`${BASE_URL}/properties/city/${city}`);
    if (!res.ok) throw new Error('Failed to search properties by city');
    return res.json();
  },

  // Income
  getIncome: async (propertyId: number): Promise<Income[]> => {
    const res = await fetch(`${BASE_URL}/income/${propertyId}`);
    if (!res.ok) throw new Error('Failed to fetch income');
    return res.json();
  },

  addIncome: async (propertyId: number, data: IncomeCreate): Promise<Income> => {
    const res = await fetch(`${BASE_URL}/income/${propertyId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to add income record');
    return res.json();
  },

  searchIncomeByDate: async (date: string): Promise<Income[]> => {
    const res = await fetch(`${BASE_URL}/income/date/${date}`);
    if (!res.ok) throw new Error('Failed to search income by date');
    return res.json();
  },

  // Expenses
  getExpenses: async (propertyId: number): Promise<Expense[]> => {
    const res = await fetch(`${BASE_URL}/expenses/${propertyId}`);
    if (!res.ok) throw new Error('Failed to fetch expenses');
    return res.json();
  },

  addExpense: async (propertyId: number, data: ExpenseCreate): Promise<Expense> => {
    const res = await fetch(`${BASE_URL}/expenses/${propertyId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to add expense record');
    return res.json();
  },

  searchExpensesByDescription: async (description: string): Promise<Expense[]> => {
    const res = await fetch(`${BASE_URL}/expenses/description/${description}`);
    if (!res.ok) throw new Error('Failed to search expenses by description');
    return res.json();
  },
};
