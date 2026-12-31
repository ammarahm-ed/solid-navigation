import {
  Route,
  RouteDefinition,
  StackRouter,
  StackRouterFrame,
  getRouter,
  useParams,
  useRoute,
  useRouter,
} from "solid-navigation";

declare module "solid-navigation" {
  export interface Routers {
    Default: {
      ScreenOne: RouteDefinition<{
        value: string;
      }>;
      ScreenTwo: RouteDefinition;
      ScreenThree: RouteDefinition;
    };
  }
}

export {
  Route,
  StackRouter,
  StackRouterFrame,
  getRouter,
  useParams,
  useRoute,
  useRouter,
};
