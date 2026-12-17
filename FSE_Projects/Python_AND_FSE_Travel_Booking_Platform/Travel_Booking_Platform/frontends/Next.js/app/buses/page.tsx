import type { Metadata } from "next";
import { BusSearch } from "@/components/buses/BusSearch";

export const metadata: Metadata = { title: "Bus tickets", description: "Search simulated coach services with seat layouts, ladies seats and boarding points." };
export default function Page() {
  return <BusSearch />;
}
