export const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
} as const;

// Union type of the values above: a typo in a product name fails to compile
export type ProductName = (typeof products)[keyof typeof products];
