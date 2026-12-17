import type { Metadata } from "next";
import { FlightSearch } from "@/components/flights/FlightSearch";

export const metadata: Metadata = { title: "Flights", description: "Search simulated flights with cabin fares, baggage and meals; one-way or round trip." };
export default function Page() {
  return <FlightSearch />;
}
