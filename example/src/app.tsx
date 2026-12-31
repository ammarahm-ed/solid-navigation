import "./globals";
import { Route, StackRouter, StackRouterFrame } from "./router";
import { ScreenOne } from "./routes/screen-one";
import { ScreenThree } from "./routes/screen-three";
import { ScreenTwo } from "./routes/screen-two";

const App = () => {
  return (
    <StackRouter initialRouteName="ScreenOne">
      <StackRouterFrame>
        <Route
          name="ScreenOne"
          component={ScreenOne}
          initialParams={{
            value: "Hello World",
          }}
        />
        <Route name="ScreenTwo" component={ScreenTwo} />
        <Route name="ScreenThree" component={ScreenThree} />
      </StackRouterFrame>
    </StackRouter>
  );
};

export { App };
