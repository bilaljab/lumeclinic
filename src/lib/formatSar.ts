/** 1200 as 1,200, with Latin digits in both languages (prices, dates and phone numbers all use them). */
export const formatSar = (amount: number) => amount.toLocaleString("en-US");
