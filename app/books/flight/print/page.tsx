import PrintBook from "@/components/PrintBook";
import { FLIGHT_BOOK } from "@/lib/books";

export default function FlightPrintPage() {
  return <PrintBook book={FLIGHT_BOOK} />;
}
