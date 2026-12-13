export interface Order {
  id: number;
  order_id: string;
  order_date: string;
  category: string;
  product: string;
  region: string;
  segment: string;
  sales: number;
  quantity: number;
  discount: number;
  profit: number;
}

export const NUMERIC_COLUMNS: { key: keyof Order; label: string }[] = [
  { key: 'sales', label: 'Sales' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'discount', label: 'Discount' },
  { key: 'profit', label: 'Profit' },
];
