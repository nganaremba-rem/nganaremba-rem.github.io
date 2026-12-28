export const THEME_KEY = "theme";

/** Runs before first paint so the page never flashes the wrong colours. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}
if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
document.documentElement.dataset.theme=t;document.documentElement.classList.add("js")})()`;
