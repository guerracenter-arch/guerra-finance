const fs = require("fs");
const path = require("path");

const OPEN_DIV = ["<", "d", "i", "v"].join("");
const CLOSE_DIV = ["<", "/", "d", "i", "v", ">"].join("");

function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.tsx?$/.test(f)) {
      let c = fs.readFileSync(p, "utf8");
      const o = c;
      c = c.replace(/<motion className=/g, OPEN_DIV + " className=");
      c = c.replace(/<motion>/g, OPEN_DIV + ">");
      c = c.replace(/<\/motion>(?!\.)/g, CLOSE_DIV);
      if (c !== o) {
        fs.writeFileSync(p, c);
        console.log("fixed", p);
      }
    }
  }
}

walk(path.join(__dirname, "../src"));
