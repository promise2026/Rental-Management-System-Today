import { listingPhotos } from "./listingPhotos";

export const demoEnabled = import.meta.env.VITE_ENABLE_DEMO === undefined
  ? import.meta.env.DEV
  : import.meta.env.VITE_ENABLE_DEMO === "true";

export const roles = {
  admin: { label: "Super User", portal: "Kamate Rentals", username: "admin3" },
  agent: { label: "Agent", portal: "Broker Workspace", username: "broker" },
  owner: { label: "Landlord", portal: "Owner Portal", username: "landlord" },
  seeker: { label: "Tenant", portal: "Renter Portal", username: "tenant" },
};
export const DEMO_KEY = "propertyConnect.demo.v1";
export const DRAFT_KEY = "propertyConnect.workspace.v1";
export const id = () => crypto.randomUUID();
export const ugandaToday = () => new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString();

export const demoTypes = ["Hostels", "Single Rooms", "Self-Contained", "Double Rooms", "Hotels / Guest Houses"].map((name, index) => ({
  id: index + 1, name,
}));

export const demoOwners = [
  { id: 1, owner_name: "Grace Nambooze", phone_number: "+256 787 360 381", email: "nkamate184@gmail.com" },
  { id: 2, owner_name: "Moses Kato", phone_number: "+256 700 123 456" },
];

const listings = [
  ["Hostel Block A – Room 12", "Entebbe", 450000, "available", 1, 1],
  ["Single Self-contained – Kisaasi", "Kisaasi", 850000, "occupied", 3, 1],
  ["Airport Road Guest House", "Entebbe", 1200000, "available", 5, 2],
  ["Kitoro Double Room", "Kitoro", 550000, "under_review", 4, 2],
  ["Lake View Single Room", "Entebbe", 320000, "available", 2, 1],
  ["Kisaasi Self-Contained Studio", "Kisaasi, Kampala", 740000, "available", 3, 1],
  ["Ntinda Double Room", "Ntinda, Kampala", 680000, "available", 4, 2],
  ["Nkumba Campus Single Room", "Nkumba", 280000, "available", 2, 1],
  ["Kampala Garden Guest House", "Kampala", 1350000, "available", 5, 2],
];

const date = (days) => {
  const value = new Date(ugandaToday());
  value.setUTCDate(value.getUTCDate() - days);
  return value.toISOString().slice(0, 10);
};

export function initialDemo() {
  return {
    inventoryVersion: 2, accounts: [], owners: [],
    properties: listings.map(([name, location, price, status, type, owner], index) => ({
      id: index + 1, name, location, price, status, property_type: type,
      owner, agent: index < 3 ? "broker" : "", contact: demoOwners[owner - 1].phone_number,
      amenities: [["Water included", "Security"], ["Private kitchen"], ["Parking", "Wi-Fi"], ["Security"], ["Water included"], ["Private bathroom", "Kitchen"], ["Private bathroom", "Parking"], ["Water included", "Near campus"], ["Wi-Fi", "Parking"]][index],
      images: [],
    })),
    agents: [{ id: "broker", name: "Daniel Ssemanda", username: "broker", phone: "+256 700 123 456", location: "Entebbe", status: "Approved" }],
    payments: [
      { id: 1, property: 1, tenant: "John Mukasa", date: date(0), amount: 450000 },
      { id: 2, property: 2, tenant: "Sarah Nakato", date: date(1), amount: 850000 },
    ],
    requests: [
      { id: 1, property: 1, username: "tenant", date: date(0), type: "Booking", message: "Can I view the room on Saturday?", status: "Pending" },
      { id: 2, property: 2, username: "tenant", date: date(2), type: "Maintenance", message: "The kitchen tap needs a repair.", status: "In Progress" },
    ],
    favorites: {}, profiles: {}, preferences: {},
  };
}

export function readDemo() {
  const saved = readStorage(DEMO_KEY);
  if (!saved) return initialDemo();
  if (saved.inventoryVersion === 2) return saved;
  const newListings = initialDemo().properties.filter((item) => item.id > 5);
  return { accounts: [], owners: [], ...saved, inventoryVersion: 2, properties: [...saved.properties, ...newListings] };
}

export function initialWorkspace() {
  return { agents: [], payments: [], requests: [], preferences: {} };
}

export function readStorage(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function canManage(role) {
  return ["admin", "owner", "agent"].includes(role);
}

export function managedProperties(properties, user) {
  if (user.role === "admin") return properties;
  if (user.role === "owner") return properties.filter((property) => String(property.owner) === String(user.ownerId ?? 1));
  if (user.role === "agent") return properties.filter((property) => property.agent === user.username);
  return properties.filter((property) => property.status === "available");
}

export function enrichProperty(property, owners = []) {
  return {
    ...property,
    property_type_details: demoTypes.find((type) => type.id === Number(property.property_type)),
    owner_details: [...demoOwners, ...owners].find((owner) => String(owner.id) === String(property.owner)),
    images: property.images?.length ? property.images : listingPhotos(property.id),
  };
}

export async function digest(password, salt) {
  const value = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + password));
  return Array.from(new Uint8Array(value), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function requestStatus(request) {
  const labels = { pending: "Pending", responded: "In Progress", closed: "Resolved" };
  return labels[request.status] || request.status;
}

export function dateLabel(date) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-UG", { dateStyle: "medium", timeZone: "Africa/Kampala" })
    .format(new Date(date.length === 10 ? `${date}T12:00:00Z` : date));
}
