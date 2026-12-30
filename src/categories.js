import {
  Tag,
  House,
  CalendarDays,
  ShoppingBag,
  Wrench,
  BriefcaseBusiness,
  Car,
  Gift,
} from "lucide-react";

export const categories = [
  ["Offers", Tag],
  ["Rentals", House],
  ["Events", CalendarDays],
  ["Buy & Sell", ShoppingBag],
  ["Services", Wrench],
  ["Jobs", BriefcaseBusiness],
  ["Vehicles", Car],
  ["Giveaways", Gift],
];

export function categoryColor(name) {
  const index = categories.findIndex(([category]) => category === name);
  return "var(--c" + Math.max(index, 0) + ")";
}
