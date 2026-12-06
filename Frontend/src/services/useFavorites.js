import { useCallback } from "react";
import { useApp } from "./context";
import useResource from "./useResource";

export default function useFavorites(enabled = true) {
  const { user, api, demo, updateDemo, notify } = useApp();
  const load = useCallback((signal) => api("accounts/favorites/", { signal }), [api]);
  const resource = useResource(enabled && user && !user.demo ? load : null);
  const favorites = user?.demo ? demo.favorites[user.username] || [] : resource.data || [];

  async function toggle(property, saved) {
    try {
      if (user.demo) {
        updateDemo((state) => {
          const current = state.favorites[user.username] || [];
          const next = current.filter((favorite) => favorite.property !== property.id);
          if (!saved) next.push({
            id: property.id, property: property.id, property_name: property.name,
            property_location: property.location, property_price: property.price, property_status: property.status,
          });
          return { ...state, favorites: { ...state.favorites, [user.username]: next } };
        });
      } else {
        await api("accounts/favorites/", { method: saved ? "DELETE" : "POST", body: { property: property.id } });
        resource.reload();
      }
      notify(saved ? "Removed from saved properties." : "Property saved.");
    } catch (error) {
      notify(error.message, "error");
    }
  }
  return { ...resource, favorites, toggle };
}
