export type Region = "dhaka" | "chattogram" | "khulna" | "rajshahi";
export const REGIONS: { id: Region; label: string }[] = [
  { id: "dhaka", label: "Dhaka / Mymensingh" },
  { id: "chattogram", label: "Chattogram / Sylhet" },
  { id: "khulna", label: "Khulna / Barisal / Gopalganj" },
  { id: "rajshahi", label: "Rajshahi / Rangpur" },
];
export interface RateItem {
  item_no: string;
  desc: string;
  unit: string;
  rates: Record<Region, number | null>;
  costable: boolean;
  _id?: number;
}
export interface EstimateItem {
  id: string;
  dsr_id: string;
  desc: string;
  unit: string;
  rate: number;
  qty: number;
}
export interface Project {
  name_of_work: string;
  estimate_id: string;
  region: Region;
  items: EstimateItem[];
}
