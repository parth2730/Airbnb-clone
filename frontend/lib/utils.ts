export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export const CATEGORIES = [
  "All",
  "Beachfront",
  "Cabins",
  "Amazing pools",
  "Farms",
  "Treehouses",
  "Luxe",
  "Countryside",
  "Heritage",
  "Mountains",
] as const;

export const PROPERTY_TYPES = [
  "Entire villa",
  "Entire home",
  "Cabin",
  "Boutique apartment",
  "Heritage haveli",
  "Farm stay",
  "Treehouse",
  "Private room",
] as const;

export const AMENITIES_OPTIONS = [
  "Wifi",
  "Pool",
  "Air conditioning",
  "Kitchen",
  "Free parking",
  "Dedicated workspace",
  "Breakfast",
  "Fireplace",
  "Mountain view",
  "Beach access",
  "Lake view",
  "Washer",
  "BBQ grill",
  "Pet friendly",
  "Garden",
] as const;
