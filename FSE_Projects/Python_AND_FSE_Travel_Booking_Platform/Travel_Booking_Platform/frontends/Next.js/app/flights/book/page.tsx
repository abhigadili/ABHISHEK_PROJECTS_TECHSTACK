import type { Metadata } from "next";
import { FlightBook } from "@/components/flights/FlightBook";

export const metadata: Metadata = { title: "Select flight seats" };
export default function Page() {
  return <FlightBook />;
}
