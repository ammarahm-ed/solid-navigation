# NativeScript Blank Template with Solid

The Vite config uses the Solid 2 JSX compiler with the NativeScript renderer.
It preserves the local navigation package link so development imports stay in
NativeScript's module pipeline and share one Solid runtime. The linked library
is excluded from NativeScript's vendor registry and Vite's dependency optimizer.
The entry also binds the global document to the current renderer's document,
replacing any document left by the native development shell.
