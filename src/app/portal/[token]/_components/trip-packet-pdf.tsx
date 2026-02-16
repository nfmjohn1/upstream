"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { format, differenceInDays } from "date-fns";
import type { PortalData } from "@/lib/queries/portal";

const styles = StyleSheet.create({
  page: {
    padding: 48,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#1a1f16",
    backgroundColor: "#faf8f4",
  },
  header: {
    borderBottom: "1px solid #c4a265",
    paddingBottom: 16,
    marginBottom: 24,
  },
  lodgeName: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 3,
    textTransform: "uppercase",
    color: "#1a1f16",
  },
  lodgeLocation: {
    fontSize: 9,
    color: "#8b8578",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1,
    textTransform: "uppercase",
    color: "#c4a265",
    marginBottom: 8,
    marginTop: 20,
  },
  text: {
    fontSize: 10,
    lineHeight: 1.6,
    color: "#1a1f16",
  },
  mutedText: {
    fontSize: 9,
    color: "#8b8578",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottom: "0.5px solid #ece6d9",
  },
  label: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: "#8b8578",
    width: 120,
  },
  value: {
    fontSize: 10,
    color: "#1a1f16",
    flex: 1,
  },
  guideCard: {
    padding: 10,
    marginVertical: 4,
    backgroundColor: "#ffffff",
    border: "0.5px solid #ece6d9",
  },
  guideName: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#1a1f16",
  },
  guideSpecialties: {
    fontSize: 8,
    color: "#c4a265",
    marginTop: 2,
  },
  footer: {
    position: "absolute",
    bottom: 32,
    left: 48,
    right: 48,
    borderTop: "0.5px solid #ece6d9",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: {
    fontSize: 8,
    color: "#8b8578",
  },
  packingItem: {
    fontSize: 10,
    lineHeight: 1.8,
    color: "#1a1f16",
  },
});

interface TripPacketPDFProps {
  data: PortalData;
}

export function TripPacketPDF({ data }: TripPacketPDFProps) {
  const { booking, guest, lodge, guides, guideAssignments } = data;
  const checkIn = new Date(booking.check_in + "T00:00:00");
  const checkOut = new Date(booking.check_out + "T00:00:00");
  const nights = differenceInDays(checkOut, checkIn);

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.lodgeName}>{lodge.name}</Text>
          {lodge.location && (
            <Text style={styles.lodgeLocation}>{lodge.location}</Text>
          )}
        </View>

        {/* Trip Summary Title */}
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Helvetica-Bold",
            marginBottom: 4,
          }}
        >
          Trip Information Packet
        </Text>
        <Text style={styles.mutedText}>
          Prepared for {guest.name} · {format(checkIn, "MMMM d")} —{" "}
          {format(checkOut, "MMMM d, yyyy")}
        </Text>

        {/* Trip Details */}
        <Text style={styles.sectionTitle}>Trip Details</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Check-in</Text>
          <Text style={styles.value}>
            {format(checkIn, "EEEE, MMMM d, yyyy")}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Check-out</Text>
          <Text style={styles.value}>
            {format(checkOut, "EEEE, MMMM d, yyyy")}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Duration</Text>
          <Text style={styles.value}>
            {nights} {nights === 1 ? "night" : "nights"}
          </Text>
        </View>
        {booking.room_name && (
          <View style={styles.row}>
            <Text style={styles.label}>Accommodation</Text>
            <Text style={styles.value}>{booking.room_name}</Text>
          </View>
        )}
        {booking.package_name && (
          <View style={styles.row}>
            <Text style={styles.label}>Package</Text>
            <Text style={styles.value}>{booking.package_name}</Text>
          </View>
        )}
        {booking.party_size > 1 && (
          <View style={styles.row}>
            <Text style={styles.label}>Party Size</Text>
            <Text style={styles.value}>{booking.party_size} guests</Text>
          </View>
        )}

        {/* Guide Assignments */}
        {guides.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Your Guides</Text>
            {guides.map((guide) => (
              <View key={guide.id} style={styles.guideCard}>
                <Text style={styles.guideName}>{guide.name}</Text>
                {guide.specialties.length > 0 && (
                  <Text style={styles.guideSpecialties}>
                    {guide.specialties.join(" · ")}
                  </Text>
                )}
                {guide.bio && (
                  <Text style={{ ...styles.mutedText, marginTop: 4 }}>
                    {guide.bio}
                  </Text>
                )}
              </View>
            ))}
          </>
        )}

        {/* Daily Itinerary */}
        {guideAssignments.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Daily Itinerary</Text>
            {guideAssignments.map((a) => (
              <View key={a.id} style={styles.row}>
                <Text style={styles.label}>
                  {format(new Date(a.date + "T00:00:00"), "EEE, MMM d")}
                </Text>
                <Text style={styles.value}>
                  {a.guide_name}
                  {a.water_name ? ` — ${a.water_name}` : ""}
                  {a.trip_type_name ? ` (${a.trip_type_name})` : ""}
                </Text>
              </View>
            ))}
          </>
        )}

        {/* Packing List */}
        <Text style={styles.sectionTitle}>Suggested Packing List</Text>
        {[
          "Valid fishing license (required)",
          "Sunscreen and sunglasses (polarized recommended)",
          "Hat with brim for sun protection",
          "Rain jacket or windbreaker",
          "Layered clothing — mornings can be cold",
          "Wading boots and waders (or inquire about rentals)",
          "Personal fly rod and reel (or inquire about lodge equipment)",
          "Camera or phone for photos",
          "Insect repellent",
          "Personal medications",
          "Reusable water bottle",
        ].map((item) => (
          <Text key={item} style={styles.packingItem}>
            • {item}
          </Text>
        ))}

        {/* Lodge Contact */}
        <Text style={styles.sectionTitle}>Lodge Contact</Text>
        {lodge.phone && (
          <View style={styles.row}>
            <Text style={styles.label}>Phone</Text>
            <Text style={styles.value}>{lodge.phone}</Text>
          </View>
        )}
        {lodge.email && (
          <View style={styles.row}>
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{lodge.email}</Text>
          </View>
        )}
        {lodge.website && (
          <View style={styles.row}>
            <Text style={styles.label}>Website</Text>
            <Text style={styles.value}>{lodge.website}</Text>
          </View>
        )}
        {guest.emergency_contact && (
          <>
            <Text style={styles.sectionTitle}>Emergency Contact</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Name</Text>
              <Text style={styles.value}>{guest.emergency_contact}</Text>
            </View>
            {guest.emergency_phone && (
              <View style={styles.row}>
                <Text style={styles.label}>Phone</Text>
                <Text style={styles.value}>{guest.emergency_phone}</Text>
              </View>
            )}
          </>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>{lodge.name}</Text>
          <Text style={styles.footerText}>Powered by Upstream</Text>
        </View>
      </Page>
    </Document>
  );
}
