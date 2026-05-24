export type StockAlert = {
  id: string;
  itemId: number;
  itemName: string;
  message: string;
  createdAt: number;
  read: boolean;
};

export type FeedbackToast = {
  id: string;
  message: string;
  variant: "success" | "error";
};
