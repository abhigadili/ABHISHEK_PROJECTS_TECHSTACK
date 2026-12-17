import type { Metadata } from "next";
import { BusBook } from "@/components/buses/BusBook";

export const metadata: Metadata = { title: "Select bus seats" };
export default function Page() {
  return <BusBook />;
}
