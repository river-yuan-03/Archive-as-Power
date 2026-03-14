let imagesData = [];
let loadedImages = [];
let loadingDone = false;

let state = "HOME"; 
let selectedRange = null;
let selectedSwatchIndex = -1;
let currentImageIndex = 0;

// Data for home range tiles and palette swatch tiles
let rangeTiles = [];
let swatchTiles = [];

// Animation start time and transition duration
let animStart = 0;
const ANIM_DURATION = 260;

const RANGE_ORDER = ["red","yellow","green","blue","purple","pink","black","white","brown"];

const RANGE_LABEL = {
  red: "Red",
  yellow: "Yellow",
  green: "Green",
  blue: "Blue",
  purple: "Purple",
  pink: "Pink",
  black: "Black",
  white: "White",
  brown: "Brown"
};

// Representative interface colour for each category
const RANGE_COLORS = {
  red: [255, 70, 70],
  yellow: [255, 220, 60],
  green: [80, 200, 120],
  blue: [80, 140, 255],
  purple: [170, 90, 255],
  pink: [255, 130, 200],
  black: [40, 40, 40],
  white: [230, 230, 230],
  brown: [160, 110, 70]
};

// Archive data: stores colour values, images, and text metadata by range
// AI use: ChatGPT helped organise and describe this nested archive data structure.
const ARCHIVE = {
  red: [
    { rgb:[188,26,16], images:["15.png"], meta:{ name:"Lang Yati · Kobeth", worlds:4, year:2025, desc:"A dragonfolk sailor capable of splitting their own body." }},
    { rgb:[93,15,15], images:["16.png"], meta:{ name:"Iduma · Ai", worlds:4, year:2024, desc:"A righteous apocalypse knight and the leader of the rebellion." }},
    { rgb:[134,64,64], images:["18.png"], meta:{ name:"Shams · Q · Teyouzade", worlds:1, year:2023, desc:"A lesser sun witch who inherited vast wealth." }}
  ],
  yellow: [
    { rgb:[207,115,52], images:["08.png"], meta:{ name:"Weilin · Xingemate", worlds:2, year:2025, desc:"The younger twin brother; an escaped experimental subject." }},
    { rgb:[229,207,136], images:["10.png","14.png","23.png"], meta:{ name:"Rovita · Planko", worlds:11, year:2026, desc:"A mad scholar; an observer of human nature." }},
    { rgb:[217,181,51], images:["11.png"], meta:{ name:"Kestrovide · Heqikaya", worlds:3, year:2025, desc:"A tired but diligent theatre tailor." }}
  ],
  green: [
    { rgb:[208,244,55], images:["04.png"], meta:{ name:"Dart · Nairo", worlds:1, year:2026, desc:"An auction-house staff member with a fulfilling family life." }},
    { rgb:[207,206,150], images:["17.png"], meta:{ name:"Navarro · M · Oraika", worlds:2, year:2023, desc:"An arrogant, wilful older vampire magnate." }},
    { rgb:[90,79,57], images:["27.png"], meta:{ name:"Haike Meng", worlds:1, year:2025, desc:"A merchant from an eastern nation." }}
  ],
  blue: [
    { rgb:[54,109,130], images:["01.png"], meta:{ name:"Leo", worlds:1, year:2026, desc:"A spring nymph who has lived for a thousand years." }},
    { rgb:[170,211,217], images:["07.png"], meta:{ name:"Mei", worlds:1, year:2025, desc:"An optimistic foodie who lost her memory." }},
    { rgb:[71,190,231], images:["22.png"], meta:{ name:"Zesa · Jehovah", worlds:5, year:2024, desc:"The elder sister in a dragonfolk family; extremely lucky, a professor." }},
    { rgb:[54,109,130], images:["29.png","30.png"], meta:{ name:"Hyeseok Yoon", worlds:3, year:2024, desc:"A self-righteous music producer." }}
  ],
  purple: [
    { rgb:[190,152,211], images:["03.png","05.png"], meta:{ name:"Cadoc · Demott", worlds:5, year:2024, desc:"A sunny, cheerful, slightly absent-minded elf." }}
  ],
  pink: [
    { rgb:[254,208,235], images:["13.png"], meta:{ name:"Nimo · Aite", worlds:2, year:2024, desc:"A strong-willed, pessimistic count’s daughter." }},
    { rgb:[233,118,247], images:["20.png"], meta:{ name:"Koga Kasuga", worlds:2, year:2023, desc:"A ghost student from the East." }},
    { rgb:[214,165,150], images:["24.png"], meta:{ name:"Paparacha · Good", worlds:2, year:2024, desc:"A child raised by werewolves." }}
  ],
  black: [
    { rgb:[8,8,8], images:["06.png"], meta:{ name:"Kosei Kaien", worlds:2, year:2025, desc:"An exchange student from the East." }},
    { rgb:[67,62,62], images:["09.png"], meta:{ name:"Kagamieda Wakoe", worlds:2, year:2025, desc:"A killer who appears suddenly and without warning." }}
  ],
  white: [
    { rgb:[183,182,197], images:["12.png"], meta:{ name:"Nemesis · Drakestone", worlds:3, year:2026, desc:"A hero incapable of using magic." }},
    { rgb:[236,240,251], images:["19.png"], meta:{ name:"Wang Jie · Stephanie", worlds:2, year:2025, desc:"The captain of a holy knight order." }},
    { rgb:[250,253,251], images:["21.png"], meta:{ name:"Genevna", worlds:2, year:2023, desc:"A demon born purely white." }},
    { rgb:[194,196,209], images:["28.png"], meta:{ name:"Jia’nu · Aoyi", worlds:4, year:2024, desc:"A kind, warm-hearted defender." }}
  ],
  brown: [
    { rgb:[92,75,46], images:["02.png"], meta:{ name:"nonoia · nirvana", worlds:3, year:2025, desc:"The only eldest son in a vampire family deep in seclusion." }},
    { rgb:[137,119,106], images:["26.png"], meta:{ name:"Lulu · Ioclam", worlds:1, year:2025, desc:"A roaming beastman; a homesteader." }}
  ]
};

function preload() {
  // Preload image JSON data returned from the server
  // Reference: https://thecodingtrain.com/tracks/p5js-2.0/p5js-2.0/loading-data
  imagesData = loadJSON("/api/images");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("sans-serif");

  // Convert JSON to an array if needed for later iteration
  if (!Array.isArray(imagesData)) imagesData = Object.values(imagesData);

  // Create the loaded image cache and count finished image loads
  loadedImages = new Array(imagesData.length);
  let loadedCount = 0;

  // Load images one by one, and only draw the interface after all finish loading
  // Reference: https://stackoverflow.com/questions/76263428/load-images-taken-from-preloaded-json-in-p5-js
  // AI use: ChatGPT helped describe the image preloading loop and completion-check logic.
  for (let i = 0; i < imagesData.length; i++) {
    loadedImages[i] = loadImage(imagesData[i].path, () => {
      loadedCount++;
      if (loadedCount === imagesData.length) loadingDone = true;
    });
  }

  buildHomeTiles();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  buildHomeTiles();
  swatchTiles = [];
  if (state === "PALETTE") buildSwatchTiles();
}

function draw() {
  // Show a loading message until all assets finish loading
  if (!loadingDone) {
    background(0);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(16);
    text("Loading archive...", width / 2, height / 2);
    return;
  }

  // Render different pages according to the current state
  if (state === "HOME") {
    background(0);
    drawHome();
  } else if (state === "PALETTE") {
    drawPalette();
  } else if (state === "GALLERY") {
    drawGallery();
  }
}

function buildHomeTiles() {
  // Build positions and sizes for the 3×3 colour tiles on the home page
  rangeTiles = [];

  const rightX = width * 0.62;
  const rightW = width * 0.34;
  const topY = height * 0.18;
  const gridH = height * 0.62;

  const cols = 3, rows = 3;
  const gap = min(rightW, gridH) * 0.08;

  const cellW = (rightW - gap * (cols - 1)) / cols;
  const cellH = (gridH - gap * (rows - 1)) / rows;
  const size = min(cellW, cellH);

  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const key = RANGE_ORDER[idx++];
      rangeTiles.push({
        key,
        x: rightX + c * (size + gap),
        y: topY + r * (size + gap),
        w: size,
        h: size
      });
    }
  }
}

function drawHome() {
  const leftX = width * 0.08;
  const leftMaxW = width * 0.50;
  const top = height * 0.14;

  fill(255);
  noStroke();
  textAlign(LEFT, TOP);
  textSize(min(56, width * 0.06));
  text("Archive as Power", leftX, top);

  fill(210);
  textSize(min(18, width * 0.02));
  text("— Primarily Japanese-inspired fantasy.", leftX, top + 74);

  fill(170);
  textSize(min(15, width * 0.017));
  textLeading(22);

  const body =
    "This website archives original character designs created by the artist over the past five years. " +
    "The main setting is a Japanese-style RPG fantasy world, with multiple derivative timelines and narrative branches.";

  // Wrap the paragraph text before drawing it
  // Reference: https://stackoverflow.com/questions/2936112/text-wrap-in-a-canvas-element
  text(wrapTextToWidth(body, leftMaxW), leftX, top + 110);

  // Draw the 3×3 colour tiles, with fill and label on hover
  for (const t of rangeTiles) {
    const hovered = hitRect(mouseX, mouseY, t);
    const col = RANGE_COLORS[t.key];

    noFill();
    stroke(255);
    strokeWeight(2);
    rect(t.x, t.y, t.w, t.h, 10);

    if (hovered) {
      noStroke();
      fill(col[0], col[1], col[2], 220);
      rect(t.x + 6, t.y + 6, t.w - 12, t.h - 12, 8);

      fill(255);
      textAlign(CENTER, TOP);
      textSize(14);
      text(RANGE_LABEL[t.key], t.x + t.w / 2, t.y + t.h + 10);
    }
  }
}

function buildSwatchTiles() {
  // Build the rectangular positions for each entry on the palette page
  swatchTiles = [];
  if (!selectedRange) return;

  const swatches = ARCHIVE[selectedRange] || [];

  const tileW = min(560, width * 0.60);
  const tileH = 76;
  const gapY = 18;

  const totalH = swatches.length * tileH + max(0, swatches.length - 1) * gapY;

  const centerY = height * 0.62; 
  let startY = centerY - totalH / 2;

  const minY = height * 0.26;
  const maxY = height * 0.90 - totalH;
  startY = constrain(startY, minY, maxY);

  const x = (width - tileW) / 2;

  for (let i = 0; i < swatches.length; i++) {
    swatchTiles.push({
      i,
      x,
      y: startY + i * (tileH + gapY),
      w: tileW,
      h: tileH
    });
  }
}

function drawPalette() {
  // Draw the palette page: title, back button, and entry list
  background(0);

  const hx = width * 0.10;
  const hy = height * 0.10;

  fill(255);
  textAlign(LEFT, TOP);
  textSize(34);
  text("Swatches", hx, hy);

  fill(190);
  textSize(16);
  text(`Range: ${RANGE_LABEL[selectedRange]}`, hx, hy + 46);

  drawBackButtonBlack("Back");

  if (swatchTiles.length === 0) buildSwatchTiles();

  const swatches = ARCHIVE[selectedRange] || [];

  // Draw each swatch entry, including colour chip, name, and image count
  for (const t0 of swatchTiles) {
    const sw = swatches[t0.i];
    const hovered = hitRect(mouseX, mouseY, t0);
    const rgb = sw?.rgb ? sw.rgb : (RANGE_COLORS[selectedRange] || [200, 200, 200]);

    const k = hovered ? 1 : 0;
    const s = lerp(1.0, 1.02, k);
    const lift = lerp(0, -2, k);

    const cx = t0.x + t0.w / 2;
    const cy = t0.y + t0.h / 2;

    const w = t0.w * s;
    const h = t0.h * s;
    const x = cx - w / 2;
    const y = cy - h / 2 + lift;

    noFill();
    stroke(255, hovered ? 255 : 210);
    strokeWeight(2);
    rect(x, y, w, h, 16);

    noStroke();
    fill(255, hovered ? 18 : 10);
    rect(x + 5, y + 5, w - 10, h - 10, 14);

    const pad = 14;
    const chipW = 74;
    const chipH = h - pad * 2;
    const chipX = x + pad;
    const chipY = y + pad;

    noFill();
    stroke(255, 170);
    strokeWeight(1.5);
    rect(chipX, chipY, chipW, chipH, 12);

    noStroke();
    fill(rgb[0], rgb[1], rgb[2], 240);
    rect(chipX + 6, chipY + 6, chipW - 12, chipH - 12, 10);

    const name = sw?.meta?.name || "Untitled";
    const imgs = sw?.images || [];
    const countText = imgs.length > 1 ? `${imgs.length} images` : `1 image`;

    const tx = chipX + chipW + 18;
    const ty = y + h / 2;

    fill(255);
    textAlign(LEFT, CENTER);
    textSize(18);
    text(name, tx, ty - 10);

    fill(170);
    textSize(13);
    text(countText, tx, ty + 14);

    if (hovered) {
      fill(255, 230);
      textAlign(RIGHT, CENTER);
      textSize(12);
      text("Open →", x + w - 18, ty);
    }
  }
}

function drawBackButtonBlack(label) {
  const bx = width * 0.10;
  const by = height * 0.10 + 86;
  const bw = 92;
  const bh = 38;

  noFill();
  stroke(255);
  strokeWeight(1.5);
  rect(bx, by, bw, bh, 10);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(14);
  text(label, bx + bw / 2, by + bh / 2);
}

function hitBackButtonBlack(px, py) {
  const bx = width * 0.10;
  const by = height * 0.10 + 86;
  const bw = 92;
  const bh = 38;
  return px >= bx && px <= bx + bw && py >= by && py <= by + bh;
}

function enterGallery(swatchIndex) {
  // Enter the gallery page and reset to the first image of that entry
  selectedSwatchIndex = swatchIndex;
  currentImageIndex = 0;
  animStart = millis();
  state = "GALLERY";
}

function drawGallery() {
  // Draw the gallery page: left image, right text, and entry animation
  background(255);

  // Use an easing function to slide in the left and right content
  // AI use: ChatGPT helped identify and describe the easing-based transition logic.
  const t = easeOutCubic(constrain((millis() - animStart) / ANIM_DURATION, 0, 1));

  const marginX = width * 0.07;
  const gap = width * 0.05;

  const leftW = width * 0.58;
  const rightW = width - marginX * 2 - gap - leftW;

  const topY = height * 0.10;
  const contentH = height * 0.82;

  const leftX_final = marginX;
  const rightX_final = marginX + leftW + gap;

  const leftX = lerp(-leftW, leftX_final, t);
  const rightX = lerp(width + rightW, rightX_final, t);

  const alphaImg = lerp(0, 255, t);
  const alphaTxt = lerp(0, 255, t);

  drawBackButtonWhite("Back");

  const sw = (ARCHIVE[selectedRange] || [])[selectedSwatchIndex];
  const images = sw?.images || [];
  const meta = sw?.meta || {};

  const file = images[currentImageIndex];
  const img = file ? findLoadedImage(file) : null;

  // Scale the image proportionally so it fits fully inside the left display area
  // Reference: https://github.com/ben-tiki/p5js-sketch-gallery
  if (img) {
    const fit = fitRect(img.width, img.height, leftW, contentH);
    const dx = leftX + (leftW - fit.w) / 2;
    const dy = topY + (contentH - fit.h) / 2;

    tint(255, alphaImg);
    image(img, dx, dy, fit.w, fit.h);
    noTint();
  }

  const tx = rightX;
  const ty = topY;

  fill(0, alphaTxt);
  noStroke();
  textAlign(LEFT, TOP);

  textSize(22);
  text("Archive Entry", tx, ty);

  fill(0, alphaTxt * 0.75);
  textSize(13);
  text(`Range: ${RANGE_LABEL[selectedRange]}`, tx, ty + 36);

  fill(0, alphaTxt);
  textSize(18);
  text(meta.name || "Untitled", tx, ty + 92);

  fill(0, alphaTxt * 0.75);
  textSize(13);
  text(`World appearances: ${meta.worlds ?? "-"}`, tx, ty + 124);
  text(`Latest year: ${meta.year ?? "-"}`, tx, ty + 144);

  fill(0, alphaTxt * 0.70);
  textSize(13);
  textLeading(20);
  text(wrapTextToWidth(meta.desc || "", rightW), tx, ty + 178);

  // Show browsing hint at the bottom: arrow keys or mouse wheel to switch images
  // Reference: https://www.w3schools.com/howto/howto_js_slideshow.asp
  fill(0, 120);
  textSize(12);
  const total = Math.max(1, images.length);
  text(`← / → or mouse wheel to browse  (${currentImageIndex + 1}/${total})`, tx, topY + contentH - 18);
}

function mousePressed() {
  // Handle mouse clicks: choose category on HOME, entry on PALETTE, or back on GALLERY
  if (!loadingDone) return;

  if (state === "HOME") {
    for (const t of rangeTiles) {
      if (hitRect(mouseX, mouseY, t)) {
        selectedRange = t.key;
        swatchTiles = [];
        buildSwatchTiles();
        state = "PALETTE";
        return;
      }
    }
  }

  if (state === "PALETTE") {
    if (hitBackButtonBlack(mouseX, mouseY)) {
      state = "HOME";
      selectedRange = null;
      swatchTiles = [];
      return;
    }
    for (const t of swatchTiles) {
      if (hitRect(mouseX, mouseY, t)) {
        enterGallery(t.i);
        return;
      }
    }
  }

  if (state === "GALLERY") {
    if (hitBackButtonWhite(mouseX, mouseY)) {
      state = "PALETTE";
      animStart = millis();
      return;
    }
  }
}

function keyPressed() {
  // Use left and right arrow keys to change images in the gallery page
  if (state !== "GALLERY") return;
  if (keyCode === RIGHT_ARROW) nextImage();
  if (keyCode === LEFT_ARROW) prevImage();
}

function mouseWheel(e) {
  // Use the mouse wheel to switch images in the gallery page
  // Reference: https://www.w3schools.com/howto/howto_js_slideshow.asp
  if (state !== "GALLERY") return;
  if (e.delta > 0) nextImage();
  else prevImage();
  return false;
}

function nextImage() {
  // Move to the next image and loop back to the first one at the end
  // Reference: https://www.w3schools.com/howto/howto_js_slideshow.asp
  const sw = (ARCHIVE[selectedRange] || [])[selectedSwatchIndex];
  const imgs = sw?.images || [];
  if (imgs.length === 0) return;
  currentImageIndex = (currentImageIndex + 1) % imgs.length;
  animStart = millis();
}

function prevImage() {
  // Move to the previous image and loop to the last one when needed
  // Reference: https://www.w3schools.com/howto/howto_js_slideshow.asp
  const sw = (ARCHIVE[selectedRange] || [])[selectedSwatchIndex];
  const imgs = sw?.images || [];
  if (imgs.length === 0) return;
  currentImageIndex = (currentImageIndex - 1 + imgs.length) % imgs.length;
  animStart = millis();
}

function drawBackButtonWhite(label) {
  const bx = width * 0.07;
  const by = height * 0.06;
  const bw = 92;
  const bh = 38;

  noFill();
  stroke(0, 70);
  strokeWeight(1.5);
  rect(bx, by, bw, bh, 10);

  noStroke();
  fill(0, 170);
  textAlign(CENTER, CENTER);
  textSize(14);
  text(label, bx + bw / 2, by + bh / 2);
}

function hitBackButtonWhite(px, py) {
  const bx = width * 0.07;
  const by = height * 0.06;
  const bw = 92;
  const bh = 38;
  return px >= bx && px <= bx + bw && py >= by && py <= by + bh;
}

function hitRect(px, py, r) {
  // Generic rectangle hit test: check whether a point is inside a rectangle
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function easeOutCubic(x) {
  return 1 - pow(1 - x, 3);
}

function fitRect(srcW, srcH, boxW, boxH) {
  // Scale an image proportionally so it fits inside the target box
  // Reference: https://github.com/ben-tiki/p5js-sketch-gallery
  const r = min(boxW / srcW, boxH / srcH);
  return { w: srcW * r, h: srcH * r };
}

function findLoadedImage(filename) {
  // Find the corresponding loaded image object by matching the filename
  // Reference: https://stackoverflow.com/questions/76263428/load-images-taken-from-preloaded-json-in-p5-js
  const target = (filename || "").toLowerCase();
  for (let i = 0; i < imagesData.length; i++) {
    const fn = (imagesData[i].filename || "").toLowerCase();
    if (fn === target) return loadedImages[i];
  }
  return null;
}

function wrapTextToWidth(str, maxW) {
  // Manually wrap text to a maximum width and return a multi-line string
  // Reference: https://stackoverflow.com/questions/2936112/text-wrap-in-a-canvas-element
  // AI use: ChatGPT helped explain this text-wrapping utility based on textWidth().
  const words = (str || "").split(" ");
  let line = "";
  let out = "";
  for (let i = 0; i < words.length; i++) {
    const test = line ? (line + " " + words[i]) : words[i];
    if (textWidth(test) > maxW) {
      out += (out ? "\n" : "") + line;
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) out += (out ? "\n" : "") + line;
  return out;
}