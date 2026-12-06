import { useCallback } from "react";
import { allPages } from "./api";
import { useApp } from "./context";
import { canManage, enrichProperty, managedProperties } from "./demo";
import useResource from "./useResource";

export default function useWorkspaceData() {
  const { user, api, demo, workspace } = useApp();
  const manager = canManage(user.role);
  const loadProperties = useCallback((signal) => allPages(api, "properties/", { signal }), [api]);
  const loadRequests = useCallback((signal) => allPages(api, "inquiries/", { signal }), [api]);
  const loadFavorites = useCallback((signal) => api("accounts/favorites/", { signal }), [api]);
  const catalog = useResource(user.demo ? null : loadProperties);
  const inquiries = useResource(user.demo ? null : loadRequests);
  const saved = useResource(user.demo || manager ? null : loadFavorites);
  if (!user.demo) return {
    catalog, inquiries, saved, properties: catalog.data || [], requests: inquiries.data || [], payments: workspace.payments,
    favorites: saved.data || [], agents: workspace.agents,
  };

  const inventory = managedProperties(demo.properties, user);
  const related = (item) => inventory.some((property) => item.property === property.id);
  return {
    catalog, inquiries, saved,
    properties: inventory.map((property) => enrichProperty(property, demo.owners)),
    requests: user.role === "admin" ? demo.requests : demo.requests.filter((item) => manager ? related(item) : item.username === user.username),
    payments: user.role === "admin" ? demo.payments : demo.payments.filter(related),
    favorites: demo.favorites[user.username] || [],
    agents: demo.agents,
  };
}
