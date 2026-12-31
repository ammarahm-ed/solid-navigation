import { render } from "@nativescript-community/solid-js";
import { Frame } from "@nativescript/core";
import { isNullOrUndefined } from "@nativescript/core/utils";
import { createSignal, onCleanup, untrack } from "solid-js";
import { createStore, produce } from "solid-js/store";
import {
  NavigationContext,
  NavigationContextInternal,
  useParams as useParamsDefault,
  useRoute as useRouteDefault,
  useRouterInternal,
  useRouter as userRouterDefault,
} from "./context";
import { Route as RouteInternal, RouteProps } from "./route";
import { StackItem } from "./stack-item";
import {
  NavigationRoute,
  NavigationStack,
  NavigationStackInternal,
  RouteOptions,
  RouteParams,
  Routers,
} from "./types";
import { createRouteID } from "./utils";

function getRoutes<
  Key extends keyof Routers,
  RouteName extends keyof Routers[Key]
>(routes?: Routers[Key]) {
  return routes
    ? Object.keys(routes).map(
        (route) =>
          ({
            name: route,
            params: (routes[route as RouteName] as { params: any })?.["params"],
            routeOptions: (routes[route as RouteName] as { options: any })?.[
              "options"
            ],
            component: (routes[route as RouteName] as { component: any })?.[
              "component"
            ],
          } as NavigationRoute<Key, RouteName>)
      )
    : [];
}

export type StackRouterProps<Key extends keyof Routers> = {
  children?: JSX.Element;
  initialRouteName?: keyof Routers[Key] | ({} & string);
  defaultRouteOptions?: RouteOptions;
  defaultPageProps?: Omit<JSX.IntrinsicElements["page"], "toString">;
};

export type StackRouterFrameProps = {
  children?: JSX.Element;
  /**
   * By default each router will use it's own `Frame` to render pages. However
   * you can set this to `true` so pages will be rendered with the topmost frame
   * in the application.
   */
  useTopMostFrame?: boolean;
  /**
   * Props for the `Frame` that renders the pages.
   */
  frameProps?: Omit<JSX.IntrinsicElements["frame"], "toString" | "ref">;
};

export function createStackRouter<Key extends keyof Routers>(
  routes?: Routers[Key]
) {
  type Router = NavigationStack<Key, keyof Routers[Key]>;
  // The same `StackRouter` can be mounted more than once, the last one is the
  // current router.
  const mountedRouters: Router[] = [];

  const StackRouter = <RouteName extends keyof Routers[Key]>(
    props: StackRouterProps<Key>
  ): JSX.Element => {
    const [frameRef, setFrameRef] = createSignal<Frame>();
    let useTopMostFrame = () => false;
    const getFrame = () =>
      untrack(() => {
        if (useTopMostFrame()) setFrameRef(Frame.topmost());
        return frameRef();
      });
    const parentContext = useRouter() as never;
    const [state, setState] = createStore<{
      routes: NavigationRoute<Key, RouteName>[];
      stack: NavigationRoute<Key, RouteName>[];
    }>({
      routes: getRoutes(routes),
      stack: [],
    });
    const navigate = (
      routeName: keyof Routers[Key],
      options?: RouteOptions & { params?: any }
    ) => {
      const routeIndex = state.routes.findIndex(
        (route) => route.name === routeName
      );
      const route = state.routes[routeIndex];
      if (!route)
        //@ts-ignore
        return console.warn(
          `Trying to navigate to a route "${
            routeName as string
          }" that does not exist in the route map.`
        );
      const frame = getFrame();
      if (!frame)
        return console.warn(
          `Trying to navigate to "${
            routeName as string
          }" without a frame. Did you forget to render <StackRouterFrame> inside <StackRouter>?`
        );
      frame.navigate({
        create: () => {
          const page = document.createElement("Page");

          if (route.pageProps || props.defaultPageProps) {
            Object.assign(page, route.pageProps || props.defaultPageProps);
          }

          page.id = createRouteID(routeName as string, 16);

          if (
            !isNullOrUndefined(options?.noHeader) ||
            !isNullOrUndefined(props.defaultRouteOptions?.noHeader) ||
            !isNullOrUndefined(route.routeOptions?.noHeader)
          ) {
            page.actionBarHidden =
              options?.noHeader ||
              props.defaultRouteOptions?.noHeader ||
              route.routeOptions?.noHeader ||
              false;
          }

          const [paramAccessor, paramSetter] = createStore<{
            [name: string]: unknown;
          }>(options?.params || route.params);

          const stackItem = {
            ...route,
            id: page.id,
            ref: page as any,
            params: options?.params || route.params,
            setParams: paramSetter,
          };

          setState(
            "stack",
            produce((stack) => {
              stack.push(stackItem);
            })
          );

          const disposer = render(
            () => (
              <StackItem
                context={context}
                paramAccessor={paramAccessor}
                route={stackItem}
              />
            ),
            page as any
          );

          const disposeNativeView = () => {
            //@ts-ignore
            disposer();
            setState(
              "stack",
              produce((stack) => {
                const index = stack.findIndex((r) => r.id === page.id);
                if (index > -1) stack.splice(index, 1);
              })
            );
            page.off("disposeNativeView", disposeNativeView);
          };
          page.on("disposeNativeView", disposeNativeView);

          return page as any;
        },
        transition:
          options?.transition ||
          route.routeOptions?.transition ||
          props.defaultRouteOptions?.transition,
        transitionAndroid:
          options?.transitionAndroid ||
          route.routeOptions?.transitionAndroid ||
          props.defaultRouteOptions?.transitionAndroid,
        transitioniOS:
          options?.transitionIOS ||
          route.routeOptions?.transitionIOS ||
          props.defaultRouteOptions?.transitionIOS,
        clearHistory:
          typeof options?.clearHistory === "boolean"
            ? options?.clearHistory
            : route.routeOptions?.clearHistory ||
              props.defaultRouteOptions?.clearHistory,
        backstackVisible:
          typeof options?.backstackVisible === "boolean"
            ? options?.backstackVisible
            : route.routeOptions?.backstackVisible ||
              props.defaultRouteOptions?.backstackVisible,
      });
    };

    const context: NavigationStack<Key, RouteName> = {
      ref: frameRef,
      navigate: navigate,
      goBack: () => {
        getFrame()?.goBack();
      },
      routes: state.routes,
      stack: state.stack,
      current: () => state.stack[state.stack.length - 1],
      initialRouteName: props.initialRouteName as RouteName,
      parent: () => parentContext,
    };

    const contextInternal: NavigationStackInternal<Key, RouteName> = {
      pushRoute: (route) => {
        setState(
          "routes",
          produce((routes) => {
            if (routes.some((r) => r.name === route.name)) return;
            routes.push(route);
          })
        );
      },
      removeRoute: (route) => {
        setState(
          "routes",
          produce((routes) => {
            const index = routes.findIndex((r) => r.name === route.name);
            if (index > -1) routes.splice(index, 1);
          })
        );
      },
      setFrameRef: setFrameRef,
      setUseTopMostFrame: (accessor) => {
        useTopMostFrame = accessor;
      },
    };

    const router = context as unknown as Router;
    mountedRouters.push(router);
    onCleanup(() => {
      mountedRouters.splice(mountedRouters.indexOf(router), 1);
    });

    return (
      <NavigationContextInternal.Provider value={contextInternal}>
        <NavigationContext.Provider value={context}>
          {props.children}
        </NavigationContext.Provider>
      </NavigationContextInternal.Provider>
    );
  };

  /**
   * Renders the pages of the closest `StackRouter`.
   */
  const StackRouterFrame = (props: StackRouterFrameProps): JSX.Element => {
    const routerInternal = useRouterInternal() as NavigationStackInternal<
      Key,
      keyof Routers[Key]
    >;
    routerInternal?.setUseTopMostFrame(() => props.useTopMostFrame ?? false);
    onCleanup(() => routerInternal?.setFrameRef(undefined));

    return (
      <>
        {!props.useTopMostFrame ? (
          <frame
            {...props.frameProps}
            ref={(ref) => {
              routerInternal?.setFrameRef(ref as unknown as Frame);
            }}
          />
        ) : null}
        {props.children}
      </>
    );
  };

  /**
   * Get the current router from anywhere, even outside of components. Returns
   * `undefined` when the `StackRouter` is not mounted.
   */
  const getRouter = (): Router | undefined =>
    mountedRouters[mountedRouters.length - 1];

  return (<RouteName extends keyof Routers[Key]>() => ({
    Route: RouteInternal as <RouteName extends keyof Routers[Key]>(
      props: RouteProps<Key, RouteName>
    ) => JSX.Element,
    StackRouter: StackRouter,
    StackRouterFrame: StackRouterFrame,
    getRouter: getRouter,
    useRouter: userRouterDefault as () => NavigationStack<Key, RouteName>,
    useRoute: useRouteDefault as <
      RouteName extends keyof Routers[Key]
    >() => NavigationRoute<Key, RouteName>,
    useParams: useParamsDefault as <
      Route extends keyof Routers[Key]
    >() => RouteParams<Key, Route>,
  }))();
}

/**
 *
 * Create a default stack router
 */

const {
  Route,
  StackRouter,
  StackRouterFrame,
  getRouter,
  useParams,
  useRoute,
  useRouter,
} =
  //@ts-ignore
  createStackRouter<"Default">() as {
    Route: (
      //@ts-ignore
      props: RouteProps<"Default", keyof Routers["Default"]>
    ) => JSX.Element;
    StackRouter: (
      //@ts-ignore
      props: StackRouterProps<"Default">
    ) => JSX.Element;
    StackRouterFrame: (props: StackRouterFrameProps) => JSX.Element;
    getRouter: () =>
      //@ts-ignore
      NavigationStack<"Default", keyof Routers["Default"]> | undefined;
    //@ts-ignore
    useRouter: () => NavigationStack<"Default", keyof Routers["Default"]>;
    //@ts-ignore
    useRoute: <RouteName extends keyof Routers["Default"]>() => NavigationRoute<
      //@ts-ignore
      "Default",
      //@ts-ignore
      RouteName
    >;
    //@ts-ignore
    useParams: <RouteName extends keyof Routers["Default"]>() => RouteParams<
      //@ts-ignore
      "Default",
      //@ts-ignore
      RouteName
    >;
  };

export {
  Route,
  StackRouter,
  StackRouterFrame,
  getRouter,
  useParams,
  useRoute,
  useRouter,
};
