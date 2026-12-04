// GolfBru Apple Watch app (SwiftUI). Built into the iPhone app by @bacons/apple-targets
// during `npx expo prebuild`. Never edit the generated ios/ folder; change files here.
/** @type {import('@bacons/apple-targets/app.plugin').Config} */
module.exports = {
  type: "watch",
  name: "GolfBruWatch",
  displayName: "GolfBru",
  icon: "../../assets/icon.png",
  colors: { $accent: "#12A150" },
  deploymentTarget: "10.0",
  bundleIdentifier: ".watchkitapp",
};
