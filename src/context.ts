import { createContext, useContext } from "solid-js";
export const NavigationContextInternal =
  createContext<unknown | null>(null);
export function useRouterInternal(): unknown | null {
  return useContext(NavigationContextInternal);
}

export const NavigationContext =
  createContext<unknown | null>(null);
export function useRouter(): unknown | null {
  return useContext(NavigationContext);
}

export const ParamsContext = createContext<unknown | null>(null);
export function useParams(): unknown | null {
  return useContext(ParamsContext);
}

export const RouteContext =
  createContext<unknown | null>(null);
export function useRoute(): unknown | null {
  return useContext(RouteContext);
}
