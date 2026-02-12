import { Plus, CalendarDays, Filter } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Tabs } from "@/components/ui/tabs";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

type BookingStatus = "inquiry" | "confirmed" | "checked_in" | "checked_out" | "completed" | "cancelled";

const bookings = [
  { id: "B-1241", guest: "Robert Traver", room: "Salmonfly Cabin", checkIn: "Feb 10", checkOut: "Feb 14", party: 2, status: "checked_in" as BookingStatus, total: 3600, balance: 0 },
  { id: "B-1242", guest: "Norman Maclean", room: "Cutthroat Room", checkIn: "Feb 11", checkOut: "Feb 15", party: 2, status: "checked_in" as BookingStatus, total: 2600, balance: 1300 },
  { id: "B-1243", guest: "Tom McGuane", room: "Hopper Cabin", checkIn: "Feb 12", checkOut: "Feb 16", party: 3, status: "checked_in" as BookingStatus, total: 3800, balance: 0 },
  { id: "B-1244", guest: "Joan Wulff", room: "Trico Room", checkIn: "Feb 10", checkOut: "Feb 12", party: 1, status: "checked_in" as BookingStatus, total: 1800, balance: 900 },
  { id: "B-1245", guest: "Lefty Kreh", room: "Blue Wing Cabin", checkIn: "Feb 8", checkOut: "Feb 11", party: 2, status: "checked_out" as BookingStatus, total: 2400, balance: 0 },
  { id: "B-1246", guest: "Yvon Chouinard", room: "Elk Suite", checkIn: "Feb 14", checkOut: "Feb 19", party: 4, status: "confirmed" as BookingStatus, total: 5500, balance: 2750 },
  { id: "B-1247", guest: "Ernest Schwiebert", room: "Salmonfly Cabin", checkIn: "Mar 15", checkOut: "Mar 19", party: 2, status: "confirmed" as BookingStatus, total: 4200, balance: 2100 },
  { id: "B-1248", guest: "Art Flick", room: "Cutthroat Room", checkIn: "Mar 22", checkOut: "Mar 25", party: 1, status: "inquiry" as BookingStatus, total: 2800, balance: 2800 },
  { id: "B-1249", guest: "Vincent Marinaro", room: "Stonefly Lodge", checkIn: "Apr 1", checkOut: "Apr 5", party: 4, status: "confirmed" as BookingStatus, total: 5100, balance: 2550 },
  { id: "B-1250", guest: "Gary Borger", room: "Elk Suite", checkIn: "Apr 8", checkOut: "Apr 12", party: 3, status: "inquiry" as BookingStatus, total: 4600, balance: 4600 },
];

const statusBadge: Record<BookingStatus, { variant: "success" | "warning" | "danger" | "info" | "default" | "gold"; label: string }> = {
  inquiry: { variant: "warning", label: "Inquiry" },
  confirmed: { variant: "success", label: "Confirmed" },
  checked_in: { variant: "info", label: "Checked In" },
  checked_out: { variant: "default", label: "Checked Out" },
  completed: { variant: "default", label: "Completed" },
  cancelled: { variant: "danger", label: "Cancelled" },
};

const tabs = [
  { id: "all", label: "All Bookings" },
  { id: "active", label: "Active" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
];

export default function BookingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        subtitle={`${bookings.length} total bookings`}
        actions={
          <div className="flex gap-3">
            <Button variant="outline">
              <CalendarDays className="mr-2 h-4 w-4" strokeWidth={1.5} />
              Calendar View
            </Button>
            <Button>
              <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
              New Booking
            </Button>
          </div>
        }
      />

      {/* Tabs */}
      <Tabs tabs={tabs} />

      {/* Filters Bar */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm">
          <Filter className="mr-1.5 h-3.5 w-3.5" strokeWidth={1.5} />
          Filters
        </Button>
        <div className="h-4 w-px bg-river-rock/20" />
        <Badge className="cursor-pointer">All Statuses</Badge>
        <Badge className="cursor-pointer">All Rooms</Badge>
      </div>

      {/* Bookings Table */}
      <div className="rounded-[2px] border border-river-rock/20 bg-linen">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Booking</TableHead>
              <TableHead>Guest</TableHead>
              <TableHead>Room</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead align="center">Party</TableHead>
              <TableHead>Status</TableHead>
              <TableHead align="right">Total</TableHead>
              <TableHead align="right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((booking) => {
              const status = statusBadge[booking.status];
              return (
                <TableRow key={booking.id} clickable>
                  <TableCell mono>
                    <span className="font-semibold text-aged-gold">
                      {booking.id}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={booking.guest} size="sm" />
                      <span className="font-medium">{booking.guest}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{booking.room}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono-upstream text-sm">
                      {booking.checkIn} — {booking.checkOut}
                    </span>
                  </TableCell>
                  <TableCell align="center" mono>
                    {booking.party}
                  </TableCell>
                  <TableCell>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </TableCell>
                  <TableCell align="right" mono>
                    ${booking.total.toLocaleString()}
                  </TableCell>
                  <TableCell align="right" mono>
                    {booking.balance > 0 ? (
                      <span className="text-danger">
                        ${booking.balance.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-success">Paid</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
