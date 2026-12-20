import {build} from "esbuild";
import tailwind from "@tailwindcss/postcss";
import postcss from "postcss";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {GET} from "./app/api/decks/route.js";
import assert from "node:assert/strict";


const bundle=await build({
  stdin:{contents:'import {createRoot} from "react-dom/client"; import Home from "./app/page.jsx"; createRoot(document.getElementById("root")).render(<Home/>);',loader:"jsx",resolveDir:process.cwd()},
  jsx:"automatic",bundle:true,minify:true,write:false,
  define:{"process.env.NODE_ENV":'"production"',"process.env.NEXT_PUBLIC_PAGES":'"true"'}
});
const script=bundle.outputFiles[0].text;
const {css}=await postcss([tailwind({optimize:true})]).process(await readFile("app/globals.css","utf8"),{from:"app/globals.css"});
const art=(await readFile("public/cards.svg")).toString('base64');
const styles=css.replaceAll("/cards.svg","data:image/svg+xml;base64,"+art);
assert(styles.includes(art)&&styles.includes(".grid")&&styles.includes("grid-cols-3"));
assert(script.includes("./decks.json")&&!script.includes("/api/generate"));
await writeFile("decks.json",JSON.stringify(await GET().json()));
await writeFile("index.html",`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Deckly | Flashcards</title><style>${styles}</style></head><body><div id="root"></div><script>${script.replaceAll("</script","<\\/script")}</script></body></html>`);
