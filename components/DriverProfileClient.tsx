"use client";

import { createContext, useActionState, useContext, useState } from "react";
import Link from "next/link";
import { driverDeleteTrip, driverEditTrip } from "@/lib/actions/driver";
import { DriverProfileEditCard } from "@/components/DriverProfileEditCard";
import { driverProfileI18n, type DriverProfileT } from "@/components/driver-profile-i18n";

const TCtx = createContext<DriverProfileT>(driverProfileI18n.ru);
const useT = () => useContext(TCtx);

type Profile = {
  fullName:      string;
  phone:         string;
  email?:        string | null;
  photoUrl?:     string | null;
  balance:       number;
  rating:        number;
  carModel:      string | null;
  carNumber:     string | null;
  licenseNumber: string | null;
  about:         string | null;
  verified:      boolean;
  createdAt:     string;
  totalSeats:    number | null;
  completedTrips: number;
  clientsCarried: number;
};

type TripRow = {
  id:            string;
  fromCity:      string;
  toCity:        string;
  date:          string;
  departureTime: string;
  price:         number;
  totalSeats:    number;
  availableSeats:number;
  status:        string;
  comment:       string | null;
  vehicleType:   string;
  pickupPoint:   string;
  urgent:        boolean;
  createdAt:     string;
  isActive:      boolean;
  listedOnSite:  boolean;
};

type ReviewRow = {
  id:         string;
  authorName: string;
  rating:     number;
  comment:    string | null;
  createdAt:  string;
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.625rem 0.875rem",
  borderRadius: "0.625rem",
  border: "1px solid #E5E7EB",
  background: "#F9FAFB",
  fontSize: "0.9rem",
  color: "#1E1B2E",
  outline: "none",
  boxSizing: "border-box",
};

function DeleteTripButton({ tripId }: { tripId: string }) {
  const t = useT();
  const [state, formAction, pending] = useActionState(driverDeleteTrip, undefined);
  const [confirm, setConfirm] = useState(false);

  if (!confirm) {
    return (
      <button
        type="button"
        onClick={() => setConfirm(true)}
        style={{
          padding: "0.4rem 0.75rem",
          borderRadius: "0.5rem",
          background: "#FEE2E2",
          color: "#DC2626",
          fontWeight: 600,
          fontSize: "0.78rem",
          border: "1px solid #FCA5A5",
          cursor: "pointer",
        }}
      >
        {t.delete}
      </button>
    );
  }

  return (
    <form action={formAction} style={{ display: "inline" }}>
      <input type="hidden" name="tripId" value={tripId} />
      <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#DC2626", marginRight: "0.5rem" }}>
        {t.sure}
      </span>
      <button
        type="submit"
        disabled={pending}
        style={{
          padding: "0.4rem 0.75rem",
          borderRadius: "0.5rem",
          background: "#DC2626",
          color: "#fff",
          fontWeight: 700,
          fontSize: "0.78rem",
          border: "none",
          cursor: pending ? "not-allowed" : "pointer",
          marginRight: "0.375rem",
        }}
      >
        {pending ? "…" : t.yesDelete}
      </button>
      <button
        type="button"
        onClick={() => setConfirm(false)}
        style={{
          padding: "0.4rem 0.75rem",
          borderRadius: "0.5rem",
          background: "#F3F4F6",
          color: "#374151",
          fontWeight: 600,
          fontSize: "0.78rem",
          border: "1px solid #E5E7EB",
          cursor: "pointer",
        }}
      >
        {t.cancel}
      </button>
      {state && "error" in state && (
        <p style={{ color: "#DC2626", fontSize: "0.72rem", marginTop: "0.25rem" }}>
          {state.error}
        </p>
      )}
    </form>
  );
}

function EditTripModal({
  trip,
  onClose,
}: {
  trip: TripRow;
  onClose: () => void;
}) {
  const t = useT();
  const [state, formAction, pending] = useActionState(driverEditTrip, undefined);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: "1.25rem",
          padding: "1.75rem",
          width: "100%",
          maxWidth: "480px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1.25rem",
          }}
        >
          <h3 style={{ fontWeight: 800, fontSize: "1.25rem", color: "#1E1B2E", margin: 0 }}>
            {t.editTrip}
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#F3F4F6",
              border: "1px solid #E5E7EB",
              borderRadius: "0.5rem",
              width: "2rem",
              height: "2rem",
              cursor: "pointer",
              color: "#6B7280",
              fontSize: "1.125rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        </div>

        <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "#6B7280", marginBottom: "1rem" }}>
          {trip.fromCity} → {trip.toCity} · {trip.date} {trip.departureTime}
        </p>

        {state && "ok" in state && state.ok && (
          <div
            style={{
              background: "#D1FAE5",
              border: "1px solid #6EE7B7",
              borderRadius: "0.75rem",
              padding: "0.75rem 1rem",
              marginBottom: "1rem",
              color: "#065F46",
              fontWeight: 600,
              fontSize: "0.875rem",
            }}
          >
            {t.saved}
          </div>
        )}

        {state && "error" in state && (
          <div
            style={{
              background: "#FEE2E2",
              border: "1px solid #FCA5A5",
              borderRadius: "0.75rem",
              padding: "0.75rem 1rem",
              marginBottom: "1rem",
              color: "#991B1B",
              fontWeight: 600,
              fontSize: "0.875rem",
            }}
          >
            {state.error}
          </div>
        )}

        <form action={formAction}>
          <input type="hidden" name="tripId" value={trip.id} />
          <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
            <label style={{ display: "block" }}>
              <span
                style={{
                  display: "block",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  color: "#374151",
                  marginBottom: "0.375rem",
                }}
              >
                {t.departureTime}
              </span>
              <input
                type="time"
                name="departureTime"
                defaultValue={trip.departureTime}
                style={inputStyle}
              />
            </label>
            <label style={{ display: "block" }}>
              <span
                style={{
                  display: "block",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  color: "#374151",
                  marginBottom: "0.375rem",
                }}
              >
                {t.pricePerSeat}
              </span>
              <input
                type="number"
                name="price"
                min={1}
                defaultValue={trip.price}
                required
                style={inputStyle}
              />
            </label>
            <label style={{ display: "block" }}>
              <span
                style={{
                  display: "block",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  color: "#374151",
                  marginBottom: "0.375rem",
                }}
              >
                {t.pickup}
              </span>
              <input
                type="text"
                name="pickupPoint"
                defaultValue={trip.pickupPoint}
                style={inputStyle}
              />
            </label>
            <label style={{ display: "block" }}>
              <span
                style={{
                  display: "block",
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  color: "#374151",
                  marginBottom: "0.375rem",
                }}
              >
                {t.comment}
              </span>
              <textarea
                name="comment"
                rows={2}
                maxLength={500}
                defaultValue={trip.comment ?? ""}
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </label>
          </div>

          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              marginTop: "1.25rem",
            }}
          >
            <button
              type="submit"
              disabled={pending}
              style={{
                flex: 1,
                padding: "0.75rem",
                borderRadius: "0.75rem",
                background: "linear-gradient(135deg, #6D28D9, #8B5CF6)",
                color: "#fff",
                fontWeight: 700,
                fontSize: "0.9375rem",
                border: "none",
                cursor: pending ? "not-allowed" : "pointer",
                opacity: pending ? 0.7 : 1,
              }}
            >
              {pending ? t.saving : t.save}
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "0.75rem 1.25rem",
                borderRadius: "0.75rem",
                background: "#F3F4F6",
                color: "#374151",
                fontWeight: 600,
                fontSize: "0.9375rem",
                border: "1px solid #E5E7EB",
                cursor: "pointer",
              }}
            >
              {t.close}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TripCard({ trip }: { trip: TripRow }) {
  const t = useT();
  const [editing, setEditing] = useState(false);

  const statusColors = {
    ACTIVE:    { bg: "#D1FAE5", color: "#065F46", label: t.statusActive },
    COMPLETED: { bg: "#DBEAFE", color: "#1E40AF", label: t.statusCompleted },
    CANCELLED: { bg: "#FEE2E2", color: "#991B1B", label: t.statusCancelled },
  };
  const st = statusColors[trip.status as keyof typeof statusColors] ?? {
    bg: "#F3F4F6",
    color: "#374151",
    label: trip.status,
  };

  const isExpired = !trip.isActive && trip.status === "ACTIVE";
  // Trip is created but its date is >2 days ahead — waiting for its date window
  const waitingForDate = trip.isActive && !trip.listedOnSite;

  return (
    <>
      {editing && (
        <EditTripModal trip={trip} onClose={() => setEditing(false)} />
      )}
      <div
        style={{
          background: "#ffffff",
          border: `1px solid ${isExpired ? "#FCA5A5" : "#E5E7EB"}`,
          borderRadius: "1rem",
          padding: trip.urgent ? 0 : "1.25rem",
          boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
          opacity: trip.status === "CANCELLED" ? 0.65 : 1,
          overflow: "hidden",
        }}
      >
        {/* Urgent header — mirrors the purple header on the public /trips card */}
        {trip.urgent && (
          <div
            style={{
              background: "#7C3AED",
              padding: "0.4rem 1rem",
              textAlign: "center",
              fontSize: "0.75rem",
              fontWeight: 700,
              color: "#ffffff",
            }}
          >
            {t.urgent}
          </div>
        )}
        <div style={{ padding: trip.urgent ? "1rem 1.25rem 1.25rem" : 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "0.5rem",
          }}
        >
          <div>
            <p style={{ fontWeight: 800, fontSize: "1rem", color: "#1E1B2E" }}>
              {trip.fromCity} → {trip.toCity}
            </p>
            <p style={{ fontSize: "0.8125rem", color: "#6B7280", marginTop: "0.125rem" }}>
              {trip.date} · {trip.departureTime} · {trip.vehicleType}
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
            {trip.listedOnSite && (
              <span
                style={{
                  background: "#D1FAE5",
                  color: "#065F46",
                  borderRadius: "999px",
                  padding: "0.2rem 0.6rem",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                }}
                title={t.onSiteHint}
              >
                {t.onSite}
              </span>
            )}
            {waitingForDate && (
              <span
                style={{
                  background: "#FEF3C7",
                  color: "#92400E",
                  borderRadius: "999px",
                  padding: "0.2rem 0.6rem",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                }}
                title={t.waitingHint}
              >
                {t.waiting}
              </span>
            )}
            {isExpired && (
              <span
                style={{
                  background: "#FEE2E2",
                  color: "#991B1B",
                  borderRadius: "999px",
                  padding: "0.2rem 0.6rem",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                }}
              >
                {t.expired}
              </span>
            )}
            <span
              style={{
                background: st.bg,
                color: st.color,
                borderRadius: "999px",
                padding: "0.2rem 0.75rem",
                fontSize: "0.78rem",
                fontWeight: 700,
              }}
            >
              {st.label}
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            flexWrap: "wrap",
            marginTop: "0.875rem",
          }}
        >
          <span
            style={{
              background: "#F3F4F6",
              borderRadius: "0.5rem",
              padding: "0.3rem 0.625rem",
              fontSize: "0.8125rem",
              fontWeight: 600,
              color: "#374151",
            }}
          >
            {`${trip.price} ${t.perSeat}`}
          </span>
          <span
            style={{
              background: "#F3F4F6",
              borderRadius: "0.5rem",
              padding: "0.3rem 0.625rem",
              fontSize: "0.8125rem",
              fontWeight: 600,
              color: "#374151",
            }}
          >
            {`${trip.availableSeats}/${trip.totalSeats} ${t.seatsShort}`}
          </span>
          <span
            style={{
              background: "#F3F4F6",
              borderRadius: "0.5rem",
              padding: "0.3rem 0.625rem",
              fontSize: "0.8125rem",
              color: "#374151",
            }}
          >
            📍 {trip.pickupPoint}
          </span>
        </div>

        {trip.comment && (
          <p
            style={{
              marginTop: "0.625rem",
              fontSize: "0.8125rem",
              color: "#6B7280",
              fontStyle: "italic",
            }}
          >
            {trip.comment}
          </p>
        )}

        {trip.status !== "CANCELLED" && (
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              marginTop: "0.875rem",
              flexWrap: "wrap",
            }}
          >
            {trip.isActive && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                style={{
                  padding: "0.4rem 0.75rem",
                  borderRadius: "0.5rem",
                  background: "#EDE9FE",
                  color: "#7C3AED",
                  fontWeight: 600,
                  fontSize: "0.78rem",
                  border: "1px solid #DDD6FE",
                  cursor: "pointer",
                }}
              >
                {t.edit}
              </button>
            )}
            <DeleteTripButton tripId={trip.id} />
          </div>
        )}
        </div>
      </div>
    </>
  );
}

export function DriverProfileClient({
  lang = "ru",
  profile,
  trips,
  reviews = [],
}: {
  lang?:    string;
  profile:  Profile;
  trips:    TripRow[];
  reviews?: ReviewRow[];
}) {
  const t = driverProfileI18n[(lang in driverProfileI18n ? lang : "ru") as keyof typeof driverProfileI18n];
  return (
    <TCtx.Provider value={t}>
      <DriverProfileInner lang={lang} profile={profile} trips={trips} reviews={reviews} />
    </TCtx.Provider>
  );
}

function DriverProfileInner({
  lang,
  profile,
  trips,
  reviews,
}: {
  lang:    string;
  profile: Profile;
  trips:   TripRow[];
  reviews: ReviewRow[];
}) {
  const t = useT();
  const [tab, setTab] = useState<"active" | "past" | "reviews">("active");

  const activeTrips = trips.filter((t) => t.isActive && t.status === "ACTIVE");
  const pastTrips = trips.filter(
    (t) =>
      t.status === "CANCELLED" ||
      t.status === "COMPLETED" ||
      (t.status === "ACTIVE" && !t.isActive),
  );

  // Count how many are currently listed on the public /trips page
  const liveOnSite = trips.filter((t) => t.listedOnSite).length;

  const memberSince = new Date(profile.createdAt).toLocaleDateString(t.dateLocale, {
    month: "long",
    year: "numeric",
  });

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto" }}>
      {/* Profile card */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "1.25rem",
          border: "1px solid #E5E7EB",
          padding: "1.75rem",
          boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
          marginBottom: "1.5rem",
        }}
      >
        {/* Header row */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
            marginBottom: "1.25rem",
          }}
        >
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            {/* Avatar / photo */}
            {profile.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photoUrl}
                alt=""
                style={{
                  width: "4rem",
                  height: "4rem",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "3px solid #EDE9FE",
                }}
              />
            ) : (
              <div
                style={{
                  width: "4rem",
                  height: "4rem",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #6D28D9, #8B5CF6)",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                  fontWeight: 800,
                  border: "3px solid #EDE9FE",
                }}
              >
                {profile.fullName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <p
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.14em",
                  color: "#7C3AED",
                  marginBottom: "0.25rem",
                }}
              >
                {t.eyebrow}
              </p>
              <h2
                style={{
                  fontSize: "1.75rem",
                  fontWeight: 800,
                  color: "#1E1B2E",
                  margin: 0,
                }}
              >
                {profile.fullName}
              </h2>
              <p style={{ fontSize: "0.875rem", color: "#6B7280", marginTop: "0.25rem" }}>
                {profile.phone}
                {profile.email ? ` · ✉ ${profile.email}` : ""} · {t.memberSince(memberSince)}
              </p>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "flex-end" }}>
            <span
              style={{
                background: profile.verified ? "#D1FAE5" : "#FEF3C7",
                color: profile.verified ? "#065F46" : "#92400E",
                borderRadius: "999px",
                padding: "0.3rem 0.875rem",
                fontSize: "0.8125rem",
                fontWeight: 700,
              }}
            >
              {profile.verified ? t.verifiedBadge : t.pendingBadge}
            </span>
            <span
              style={{
                background: "#EDE9FE",
                color: "#7C3AED",
                borderRadius: "999px",
                padding: "0.3rem 0.875rem",
                fontSize: "0.8125rem",
                fontWeight: 700,
              }}
            >
              ★ {profile.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Info grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
            gap: "0.75rem",
          }}
        >
          {[
            { label: t.balance, value: `${profile.balance} ${t.currency}` },
            {
              label: t.car,
              value:
                [profile.carModel, profile.carNumber]
                  .filter(Boolean)
                  .join(" · ") || t.notSet,
            },
            {
              label: t.license,
              value: profile.licenseNumber ?? t.notSet,
            },
            {
              label: t.about,
              value: profile.about || "—",
            },
          ].map(({ label, value }) => (
            <div
              key={label}
              style={{
                background: "#F9FAFB",
                borderRadius: "0.75rem",
                padding: "0.875rem",
              }}
            >
              <p
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  color: "#6B7280",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: "0.25rem",
                }}
              >
                {label}
              </p>
              <p style={{ fontWeight: 600, color: "#1E1B2E", fontSize: "0.9rem" }}>
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <DriverProfileEditCard
        t={t}
        data={{
          phone: profile.phone,
          email: profile.email ?? null,
          carModel: profile.carModel,
          carNumber: profile.carNumber,
          totalSeats: profile.totalSeats,
          about: profile.about,
          rating: profile.rating,
          completedTrips: profile.completedTrips,
          clientsCarried: profile.clientsCarried,
        }}
      />

      {/* Trips section */}
      <div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.75rem",
            marginBottom: "1rem",
          }}
        >
          <h3
            style={{
              fontSize: "1.25rem",
              fontWeight: 800,
              color: "#1E1B2E",
              margin: 0,
            }}
          >
            {t.myTrips}
          </h3>
          <Link
            href={`/${lang}/driver/add-trip`}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "0.75rem",
              background: "linear-gradient(135deg, #6D28D9, #8B5CF6)",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.875rem",
              textDecoration: "none",
              boxShadow: "0 2px 8px rgba(109,40,217,0.25)",
            }}
          >
            {t.addTrip}
          </Link>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: "0.375rem",
            background: "#F3F4F6",
            borderRadius: "0.875rem",
            padding: "0.25rem",
            marginBottom: "1rem",
            width: "fit-content",
          }}
        >
          {(["active", "past", "reviews"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              style={{
                padding: "0.5rem 1.25rem",
                borderRadius: "0.625rem",
                fontSize: "0.875rem",
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                background: tab === key ? "#ffffff" : "transparent",
                color: tab === key ? "#7C3AED" : "#6B7280",
                boxShadow: tab === key ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
                transition: "all 0.15s",
              }}
            >
              {key === "active"
                ? t.tabActive(activeTrips.length)
                : key === "past"
                  ? t.tabArchive(pastTrips.length)
                  : t.tabReviews(reviews.length)}
            </button>
          ))}
        </div>

        {/* Info strip: how many trips are live on the public site right now */}
        {tab !== "reviews" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              background: liveOnSite > 0 ? "#F0FDF4" : "#F9FAFB",
              border: `1px solid ${liveOnSite > 0 ? "#BBF7D0" : "#E5E7EB"}`,
              borderRadius: "0.75rem",
              padding: "0.625rem 0.875rem",
              marginBottom: "1rem",
              fontSize: "0.8125rem",
              color: liveOnSite > 0 ? "#166534" : "#6B7280",
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: "0.5rem",
                height: "0.5rem",
                borderRadius: "50%",
                background: liveOnSite > 0 ? "#22C55E" : "#9CA3AF",
                boxShadow: liveOnSite > 0 ? "0 0 0 3px rgba(34,197,94,0.2)" : "none",
              }}
            />
            {liveOnSite > 0
              ? t.liveOnSite(liveOnSite)
              : t.noneOnSite}
          </div>
        )}

        {/* Reviews tab */}
        {tab === "reviews" ? (
          reviews.length === 0 ? (
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #E5E7EB",
                borderRadius: "1rem",
                padding: "3rem 2rem",
                textAlign: "center",
                color: "#6B7280",
              }}
            >
              <p style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>⭐</p>
              {t.noReviews}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
              {reviews.map((review) => (
                <div
                  key={review.id}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #E5E7EB",
                    borderRadius: "1rem",
                    padding: "1.25rem",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                    }}
                  >
                    <p style={{ fontWeight: 700, color: "#1E1B2E", margin: 0 }}>
                      {review.authorName}
                    </p>
                    <span style={{ color: "#F59E0B", fontWeight: 700, fontSize: "0.875rem" }}>
                      {"★".repeat(review.rating)}
                      <span style={{ color: "#E5E7EB" }}>{"★".repeat(5 - review.rating)}</span>
                    </span>
                  </div>
                  {review.comment && (
                    <p
                      style={{
                        marginTop: "0.5rem",
                        fontSize: "0.875rem",
                        color: "#6B7280",
                        lineHeight: 1.6,
                        background: "#F9FAFB",
                        borderRadius: "0.75rem",
                        padding: "0.75rem",
                      }}
                    >
                      {review.comment}
                    </p>
                  )}
                  <p style={{ marginTop: "0.5rem", fontSize: "0.75rem", color: "#9CA3AF" }}>
                    {new Date(review.createdAt).toLocaleDateString(t.dateLocale, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              ))}
            </div>
          )
        ) : (tab === "active" ? activeTrips : pastTrips).length === 0 ? (
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #E5E7EB",
              borderRadius: "1rem",
              padding: "3rem 2rem",
              textAlign: "center",
              color: "#6B7280",
            }}
          >
            {tab === "active"
              ? t.noActive
              : t.archiveEmpty}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
            {(tab === "active" ? activeTrips : pastTrips).map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
