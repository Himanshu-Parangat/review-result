import { createRoot } from "react-dom/client";

const GREETING = "Review Result";

const root = document.querySelector("#root");

if (!(root instanceof HTMLDivElement)) {
	throw new Error("Root element '#root' was not found.");
}

createRoot(root).render(
	<main>
		<p>{GREETING}</p>
	</main>,
);
