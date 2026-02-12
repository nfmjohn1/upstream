import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

const guests = [
  { id: "1", name: "Robert Traver", email: "rtraver@example.com", phone: "(406) 555-0101", trips: 5, lastVisit: "Feb 2026", lifetime: 12400, tags: ["VIP", "Returning"], dietary: "None" },
  { id: "2", name: "Norman Maclean", email: "nmaclean@example.com", phone: "(406) 555-0102", trips: 3, lastVisit: "Jan 2026", lifetime: 8200, tags: ["Returning"], dietary: "Gluten-free" },
  { id: "3", name: "Tom McGuane", email: "tmcguane@example.com", phone: "(406) 555-0103", trips: 7, lastVisit: "Feb 2026", lifetime: 18900, tags: ["VIP", "Returning"], dietary: "None" },
  { id: "4", name: "Joan Wulff", email: "jwulff@example.com", phone: "(212) 555-0104", trips: 2, lastVisit: "Feb 2026", lifetime: 5600, tags: ["Returning"], dietary: "Vegetarian" },
  { id: "5", name: "Lefty Kreh", email: "lkreh@example.com", phone: "(301) 555-0105", trips: 4, lastVisit: "Jan 2026", lifetime: 11200, tags: ["VIP"], dietary: "None" },
  { id: "6", name: "Dave Whitlock", email: "dwhitlock@example.com", phone: "(479) 555-0106", trips: 1, lastVisit: "Feb 2026", lifetime: 3200, tags: [], dietary: "Dairy-free" },
  { id: "7", name: "John Gierach", email: "jgierach@example.com", phone: "(303) 555-0107", trips: 6, lastVisit: "Jan 2026", lifetime: 15800, tags: ["VIP", "Returning"], dietary: "None" },
  { id: "8", name: "Craig Mathews", email: "cmathews@example.com", phone: "(406) 555-0108", trips: 3, lastVisit: "Dec 2025", lifetime: 7400, tags: ["Returning"], dietary: "None" },
  { id: "9", name: "Yvon Chouinard", email: "ychouinard@example.com", phone: "(805) 555-0109", trips: 2, lastVisit: "Feb 2026", lifetime: 9800, tags: ["VIP"], dietary: "Pescatarian" },
  { id: "10", name: "Ernest Schwiebert", email: "eschwiebert@example.com", phone: "(609) 555-0110", trips: 1, lastVisit: "—", lifetime: 0, tags: [], dietary: "None" },
];

export default function GuestsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Guest Directory"
        subtitle={`${guests.length} guests on file`}
        actions={
          <Button>
            <Plus className="mr-2 h-4 w-4" strokeWidth={1.5} />
            Add Guest
          </Button>
        }
      />

      {/* Search & Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-river-rock"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            className="font-body w-full rounded-[2px] border border-river-rock/20 bg-linen py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder:text-river-rock transition-colors focus:border-aged-gold focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <Badge variant="gold" className="cursor-pointer">All</Badge>
          <Badge className="cursor-pointer">VIP</Badge>
          <Badge className="cursor-pointer">Returning</Badge>
        </div>
      </div>

      {/* Guest Table */}
      <div className="rounded-[2px] border border-river-rock/20 bg-linen">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Guest</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead align="center">Trips</TableHead>
              <TableHead>Last Visit</TableHead>
              <TableHead>Dietary</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead align="right">Lifetime Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {guests.map((guest) => (
              <TableRow key={guest.id} clickable>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar name={guest.name} size="sm" />
                    <span className="font-medium">{guest.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="text-sm">{guest.email}</p>
                    <p className="font-mono-upstream text-xs text-text-secondary">
                      {guest.phone}
                    </p>
                  </div>
                </TableCell>
                <TableCell align="center" mono>
                  {guest.trips}
                </TableCell>
                <TableCell>
                  <span className="font-mono-upstream text-sm">
                    {guest.lastVisit}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-text-secondary">
                    {guest.dietary}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {guest.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant={tag === "VIP" ? "gold" : "default"}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell align="right" mono>
                  {guest.lifetime > 0
                    ? `$${guest.lifetime.toLocaleString()}`
                    : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
