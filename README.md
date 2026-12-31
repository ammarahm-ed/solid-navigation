# solid-navigation

Native navigation for SolidJS mobile apps built with NativeScript.

> **Warning**
> This is a work in progress.

## Installation

```
npm install solid-navigation --save
```

## Usage

Create a router inside a new file, for example `app/router.ts`;

```tsx
import { createStackRouter, RouteDefinition } from "solid-navigation";

declare module "solid-navigation" {
  export interface Routers {
    Default: {
      Home: RouteDefinition<{
        user: string;
      }>;
      Settings: RouteDefinition;
      Feed: RouteDefinition;
    };
  }
}

export const {
  Route,
  StackRouter,
  StackRouterFrame,
  getRouter,
  useParams,
  useRouter,
} = createStackRouter<"Default">();
```

Use the router in your app. The pages are rendered inside `<StackRouterFrame>`:

```tsx
import Home from "./home";
import { Route, StackRouter, StackRouterFrame } from "./router";

const App = () => {
  return (
    <StackRouter initialRouteName="Home">
      <StackRouterFrame>
        <Route
          name="Home"
          component={Home}
          initialParams={{
            user: "@ammarahmed",
          }}
        />
      </StackRouterFrame>
    </StackRouter>
  );
};
```

### Persistent UI

Anything inside `<StackRouter>` can use `useRouter()`, so you can keep UI like a bottom navigation outside of the frame:

```tsx
<StackRouter initialRouteName="Home">
  <gridlayout rows="*, auto">
    <StackRouterFrame frameProps={{ row: 0 }}>
      <Route name="Home" component={Home} />
      <Route name="Settings" component={Settings} />
    </StackRouterFrame>

    <BottomNavigation row={1} />
  </gridlayout>
</StackRouter>
```

```tsx
const BottomNavigation = (props: { row: number }) => {
  const router = useRouter();
  return (
    <stacklayout row={props.row} orientation="horizontal">
      <button
        text={router.current()?.name === "Home" ? "• Home" : "Home"}
        on:tap={() => router.navigate("Home")}
      />
      <button
        text={router.current()?.name === "Settings" ? "• Settings" : "Settings"}
        on:tap={() => router.navigate("Settings")}
      />
    </stacklayout>
  );
};
```

### `<StackRouterFrame>` props

| Prop              | Description                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| `frameProps`      | Props for the `Frame` that renders the pages.                                                    |
| `useTopMostFrame` | Set to `true` to render pages in the topmost frame of the app instead of the router's own frame. |

> **Upgrading from 1.0.0-alpha.16 or older?** `<StackRouter>` no longer renders a frame by itself. Wrap your routes in `<StackRouterFrame>`, and move `frameProps` and `useTopMostFrame` from `<StackRouter>` to it.

### Access the router from anywhere

`getRouter()` returns the current router, even outside of components. It returns `undefined` while the `<StackRouter>` is not mounted.

```ts
import { getRouter } from "./router";

export function onNotificationTap() {
  getRouter()?.navigate("Settings");
}
```

If the same `<StackRouter>` is mounted more than once, `getRouter()` returns the one mounted last. Use `createStackRouter()` to create a separate router with its own `getRouter()`.

## MIT Licensed
