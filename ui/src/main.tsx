import { render } from "preact"
import { App } from "./app"
import "./styles.css"

render(<App />, document.getElementById("root")!)

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => { /* PWA is optional */ }))
}
