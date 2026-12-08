import BookReader from "@/components/BookReader";
import { FLIGHT_BOOK } from "@/lib/books";

export const metadata = { title: "Flight Announcements – English Master 3D" };

export default function FlightPage() {
  return <BookReader book={FLIGHT_BOOK} pdfHref="/pdf/english-master-flight-announcements.pdf" printHref="/books/flight/print" />;
}
