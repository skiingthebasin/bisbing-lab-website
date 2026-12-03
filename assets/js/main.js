function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

async function loadJson(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
  return res.json();
}

async function renderHome() {
  const researchGrid = document.getElementById("home-research-grid");
  const pubList = document.getElementById("home-recent-pubs");
  const newsGrid = document.getElementById("home-news-grid");
  if (!researchGrid && !pubList && !newsGrid) return;

  try {
    if (researchGrid) {
      const { themes } = await loadJson("data/research.json");
      researchGrid.innerHTML = themes
        .slice(0, 3)
        .map(
          (t) => `
          <article class="card">
            <span class="card-tag">${escapeHtml(t.tag)}</span>
            <h3>${escapeHtml(t.title)}</h3>
            <p>${escapeHtml(t.summary)}</p>
          </article>`
        )
        .join("");
    }
    if (newsGrid) {
      const { news } = await loadJson("data/news.json");
      newsGrid.innerHTML = news
        .map(
          (n) => `
          <article class="card news-card">
            <div class="news-media">
              ${n.image ? `<img src="${escapeHtml(n.image)}" alt="${escapeHtml(n.title)}" loading="lazy" onerror="this.remove()" />` : ""}
            </div>
            <div class="news-body">
              <span class="card-tag amber">${escapeHtml(n.date)} · ${escapeHtml(n.outlet)}</span>
              <h3>${n.url ? `<a href="${escapeHtml(n.url)}" target="_blank" rel="noopener">${escapeHtml(n.title)}</a>` : escapeHtml(n.title)}</h3>
              <p>${escapeHtml(n.summary)}</p>
            </div>
          </article>`
        )
        .join("");
    }
    if (pubList) {
      const { publications } = await loadJson("data/publications.json");
      pubList.innerHTML = publications
        .slice(0, 3)
        .map(renderPubItem)
        .join("");
    }
  } catch (err) {
    console.error(err);
  }
}

async function renderResearch() {
  const container = document.getElementById("research-themes");
  if (!container) return;
  try {
    const { themes } = await loadJson("data/research.json");
    container.innerHTML = themes
      .map(
        (t) => `
        <article class="card" id="${escapeHtml(t.id)}">
          <span class="card-tag ${t.id === "whittell" ? "amber" : ""}">${escapeHtml(t.tag)}</span>
          <h3>${escapeHtml(t.title)}</h3>
          <p>${escapeHtml(t.summary)}</p>
          <ul class="clean-list">
            ${(t.details || []).map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
          </ul>
        </article>`
      )
      .join("");
  } catch (err) {
    console.error(err);
  }
}

function renderPersonCard(m, badgeColor) {
  const style = badgeColor ? `style="background: ${badgeColor};"` : "";
  return `
    <article class="card person-card" tabindex="0">
      <div class="person-banner">
        ${m.actionPhoto ? `<img class="person-action-bg" src="${escapeHtml(m.actionPhoto)}" alt="" loading="lazy" onerror="this.remove()" />` : ""}
        <div class="person-banner-content">
          <div class="person-avatar-wrap" ${style}>
            <span aria-hidden="true">${escapeHtml(m.initials || "FL")}</span>
            ${m.headshot ? `<img src="${escapeHtml(m.headshot)}" alt="${escapeHtml(m.name)}" loading="lazy" onerror="this.remove()" />` : ""}
          </div>
          <h3>${escapeHtml(m.name)}</h3>
          <p class="person-role">${escapeHtml(m.role)}</p>
        </div>
      </div>
      <div class="person-drawer">
        <div class="person-drawer-inner">
          <p>${escapeHtml(m.focus)}</p>
        </div>
      </div>
    </article>`;
}

async function renderPeople() {
  const piBox = document.getElementById("people-pi");
  const gradBox = document.getElementById("people-grads");
  const staffBox = document.getElementById("people-staff");
  const leadCritterBox = document.getElementById("people-lead-critter");
  const crittersBox = document.getElementById("people-critters");
  const alumniBox = document.getElementById("people-alumni");
  if (!piBox && !gradBox && !staffBox && !crittersBox && !alumniBox) return;

  try {
    const data = await loadJson("data/people.json");
    if (piBox && data.pi) {
      const p = data.pi;
      const linksHtml = (p.links || [])
        .map(
          (l) =>
            `<a class="btn btn-dark" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label)}</a>`
        )
        .join("");
      let bioHtml = escapeHtml(p.bio);
      if (p.whittellNewsUrl) {
        bioHtml = bioHtml.replace(
          "Sarah was named",
          `<a href="${escapeHtml(p.whittellNewsUrl)}" target="_blank" rel="noopener">Sarah was named</a>`
        );
      }
      piBox.innerHTML = `
        <div class="card pi-card">
          <div class="pi-info">
            <div class="pi-top">
              <div class="person-avatar-wrap" style="width:88px;height:88px;font-size:1.75rem;margin-bottom:0;flex-shrink:0;">
                <span aria-hidden="true">${escapeHtml(p.initials)}</span>
                ${p.headshot ? `<img src="${escapeHtml(p.headshot)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.remove()" />` : ""}
              </div>
              <div>
                <h2 style="margin-bottom:0.2rem;">${escapeHtml(p.name)}</h2>
                <p class="person-role" style="margin-bottom:0.2rem;">${escapeHtml(p.role)}</p>
                <p class="person-meta" style="margin-bottom:0;">${escapeHtml(p.affiliation)}<br />${escapeHtml(p.office || "")}</p>
              </div>
            </div>
            <p>${bioHtml}</p>
            <div class="btn-row" style="margin-top: 1.1rem;">
              <a class="btn btn-primary" href="mailto:${escapeHtml(p.email)}">${escapeHtml(p.email)}</a>
              ${linksHtml}
            </div>
          </div>
          <div class="pi-action-wrap">
            ${p.actionPhoto ? `<img src="${escapeHtml(p.actionPhoto)}" alt="${escapeHtml(p.name)} in the field" loading="lazy" onerror="this.remove()" />` : ""}
          </div>
        </div>`;
    }

    if (gradBox) {
      const grads = data.gradStudents || [];
      const tier = gradBox.closest(".sequoia-tier");
      if (grads.length === 0 && tier) {
        tier.hidden = true;
      } else {
        gradBox.innerHTML = grads
          .map((m) => renderPersonCard(m, "var(--forest)"))
          .join("");
      }
    }

    if (staffBox) {
      staffBox.innerHTML = (data.staff || [])
        .map((m) => renderPersonCard(m, "var(--sage)"))
        .join("");
    }

    if (leadCritterBox && data.leadCritter) {
      leadCritterBox.innerHTML = `<div class="grid-3">${renderPersonCard(data.leadCritter, "var(--amber)")}</div>`;
    }

    if (crittersBox) {
      crittersBox.innerHTML = (data.critters || [])
        .map((c) => renderPersonCard(c, "var(--amber)"))
        .join("");
    }

    if (alumniBox && data.alumni) {
      const renderAlumniCard = (title, groups) => `
        <article class="card">
          <span class="card-tag">${escapeHtml(title)}</span>
          <h3>${escapeHtml(title)} Alumni</h3>
          ${(groups || [])
            .map(
              (g) => `
              <p class="person-role" style="margin-top: 0.9rem;">${escapeHtml(g.group)}</p>
              <ul class="clean-list">
                ${(g.names || []).map((n) => `<li>${escapeHtml(n)}</li>`).join("")}
              </ul>`
            )
            .join("")}
        </article>`;
      alumniBox.innerHTML =
        renderAlumniCard("University of Nevada, Reno", data.alumni.unr) +
        renderAlumniCard("Cal Poly – SLO", data.alumni.calPoly);
    }
  } catch (err) {
    console.error(err);
  }
}

function renderPubItem(pub) {
  return `
    <article class="pub-item" data-region="${escapeHtml(pub.region || "")}" data-region-label="${escapeHtml(pub.regionLabel || "")}" tabindex="0">
      <div class="pub-meta">
        <span class="pub-year">${escapeHtml(pub.date || pub.year)}</span>
        <span class="pub-journal">${escapeHtml(pub.journal)}</span>
        ${pub.regionLabel ? `<span class="pub-region-pill">${escapeHtml(pub.regionLabel)}</span>` : ""}
      </div>
      <h3 class="pub-title">${escapeHtml(pub.title)}</h3>
      <p class="pub-authors">${escapeHtml(pub.authors)}</p>
    </article>`;
}

// Western US + Alaska FIPS codes in us-atlas states-10m.json
const WEST_FIPS = new Set(["04", "06", "08", "16", "30", "32", "35", "41", "49", "53", "56"]);

function lonLatToTilePixel(lon, lat, z) {
  const n = Math.pow(2, z);
  const x = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return {
    tx: Math.floor(x),
    ty: Math.floor(y),
    px: Math.floor((x - Math.floor(x)) * 256),
    py: Math.floor((y - Math.floor(y)) * 256)
  };
}

function hypsometricColor(elevM, shade) {
  // Raven-style hypsometric ramp (meters) blended with NW-lit hillshade (0..1)
  let r, g, b;
  if (elevM < 250) {
    r = 148; g = 176; b = 132;
  } else if (elevM < 900) {
    const t = (elevM - 250) / 650;
    r = 148 + t * (215 - 148);
    g = 176 + t * (196 - 176);
    b = 132 + t * (152 - 132);
  } else if (elevM < 1900) {
    const t = (elevM - 900) / 1000;
    r = 215 + t * (196 - 215);
    g = 196 + t * (145 - 196);
    b = 152 + t * (102 - 152);
  } else if (elevM < 2900) {
    const t = (elevM - 1900) / 1000;
    r = 196 + t * (174 - 196);
    g = 145 + t * (112 - 145);
    b = 102 + t * (76 - 102);
  } else {
    const t = Math.min(1, (elevM - 2900) / 1100);
    r = 174 + t * (239 - 174);
    g = 112 + t * (229 - 112);
    b = 76 + t * (212 - 76);
  }
  const light = 0.52 + shade * 0.62;
  return [
    Math.max(0, Math.min(255, Math.round(r * light))),
    Math.max(0, Math.min(255, Math.round(g * light))),
    Math.max(0, Math.min(255, Math.round(b * light)))
  ];
}

async function fetchTerrariumTiles(boundsList, z) {
  const tileKeys = new Map();
  boundsList.forEach(([minLon, minLat, maxLon, maxLat]) => {
    const tl = lonLatToTilePixel(minLon, maxLat, z);
    const br = lonLatToTilePixel(maxLon, minLat, z);
    for (let tx = tl.tx; tx <= br.tx; tx++) {
      for (let ty = tl.ty; ty <= br.ty; ty++) {
        tileKeys.set(`${z}/${tx}/${ty}`, { z, tx, ty });
      }
    }
  });

  const tileData = new Map();
  await Promise.all(
    [...tileKeys.values()].map(
      ({ z: tz, tx, ty }) =>
        new Promise((resolve) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            const c = document.createElement("canvas");
            c.width = 256;
            c.height = 256;
            const cctx = c.getContext("2d");
            cctx.drawImage(img, 0, 0);
            tileData.set(`${tz}/${tx}/${ty}`, cctx.getImageData(0, 0, 256, 256).data);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${tz}/${tx}/${ty}.png`;
        })
    )
  );
  return tileData;
}

function sampleElevation(tileData, lon, lat, z) {
  const { tx, ty, px, py } = lonLatToTilePixel(lon, lat, z);
  const data = tileData.get(`${z}/${tx}/${ty}`);
  if (!data) return null;
  const idx = (py * 256 + px) * 4;
  return data[idx] * 256 + data[idx + 1] + data[idx + 2] / 256 - 32768;
}

function renderProjectedHillshade(ctx, width, height, projection, clipFeatures, tileData, z, rect) {
  ctx.save();
  ctx.beginPath();
  const canvasPath = d3.geoPath(projection, ctx);
  clipFeatures.forEach((f) => canvasPath(f));
  ctx.clip();

  const imgData = ctx.getImageData(0, 0, width, height);
  const out = imgData.data;
  const x0 = Math.max(0, Math.floor(rect[0]));
  const y0 = Math.max(0, Math.floor(rect[1]));
  const x1 = Math.min(width, Math.ceil(rect[2]));
  const y1 = Math.min(height, Math.ceil(rect[3]));
  const stepDeg = 0.05;

  for (let py = y0; py < y1; py++) {
    for (let px = x0; px < x1; px++) {
      const idx = (py * width + px) * 4;
      // Only shade pixels that belong to the clipped land mask (we pre-filled land alpha = 255 in temp or check clip)
      const ll = projection.invert([px, py]);
      if (!ll || Number.isNaN(ll[0]) || Number.isNaN(ll[1])) continue;
      const [lon, lat] = ll;
      const eC = sampleElevation(tileData, lon, lat, z);
      if (eC === null) continue;
      const eW = sampleElevation(tileData, lon - stepDeg, lat, z) ?? eC;
      const eE = sampleElevation(tileData, lon + stepDeg, lat, z) ?? eC;
      const eN = sampleElevation(tileData, lon, lat + stepDeg, z) ?? eC;
      const eS = sampleElevation(tileData, lon, lat - stepDeg, z) ?? eC;

      const dzdx = (eE - eW) / (2 * 4000);
      const dzdy = (eN - eS) / (2 * 4000);
      // NW illumination vector (-0.6, 0.6, 0.53)
      const nx = -dzdx;
      const ny = -dzdy;
      const nz = 1;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      const shade = Math.max(0, Math.min(1, (-0.55 * nx + 0.55 * ny + 0.63 * nz) / len));
      const [r, g, b] = hypsometricColor(eC, shade);
      out[idx] = r;
      out[idx + 1] = g;
      out[idx + 2] = b;
      out[idx + 3] = 255;
    }
  }

  // Write offscreen and composite through clip so ocean stays 100% untouched!
  const off = document.createElement("canvas");
  off.width = width;
  off.height = height;
  off.getContext("2d").putImageData(imgData, 0, 0);
  ctx.drawImage(off, 0, 0);
  ctx.restore();
}

async function renderPublications() {
  const listEl = document.getElementById("publications-list");
  const datasetsEl = document.getElementById("datasets-list");
  const bannerEl = document.getElementById("active-region-banner");
  const bannerNameEl = document.getElementById("active-region-name");
  const clearBtn = document.getElementById("clear-region-btn");
  const mapReadout = document.getElementById("map-active-region");
  const resetMapBtn = document.getElementById("map-reset-btn");
  const canvas = document.getElementById("pub-map-canvas");
  const svg = document.getElementById("pub-map-svg");
  if (!listEl && !datasetsEl) return;

  try {
    const data = await loadJson("data/publications.json");
    const pubs = data.publications || [];
    const regions = data.regions || [];
    const regionLabelMap = Object.fromEntries(regions.map((r) => [r.id, r.label]));
    let selectedRegion = "";
    let regionPaths = [];

    function setMapHighlight(regionId, labelText) {
      if (mapReadout) {
        mapReadout.textContent = labelText || "Hover a publication or click a region";
      }
      svg?.classList.toggle("has-active", Boolean(regionId));
      regionPaths.forEach((el) => {
        const match = Boolean(regionId) && el.dataset.region === regionId;
        el.classList.toggle("is-active", match);
      });
    }

    async function initAlbersMap() {
      if (!canvas || !svg) return;
      const W = 560;
      const H = 520;
      const ctx = canvas.getContext("2d");

      // Ocean background immediately
      ctx.fillStyle = "#bfd3dc";
      ctx.fillRect(0, 0, W, H);

      if (typeof d3 === "undefined" || typeof topojson === "undefined") {
        if (mapReadout) mapReadout.textContent = "Map libraries failed to load.";
        return;
      }

      try {
        const [usTopo, regionsGeo] = await Promise.all([
          loadJson("https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json"),
          loadJson("data/regions.geojson")
        ]);

      const allStates = topojson.feature(usTopo, usTopo.objects.states).features;
      const westStates = allStates.filter((f) => WEST_FIPS.has(String(f.id).padStart(2, "0")));
      const akState = allStates.find((f) => String(f.id).padStart(2, "0") === "02");

      // True Albers Equal Area CONUS (EPSG:5070 parameters)
      const westProj = d3.geoConicEqualArea()
        .parallels([29.5, 45.5])
        .rotate([96, 0])
        .fitExtent([[170, 14], [546, 504]], { type: "FeatureCollection", features: westStates });

      // SE Alaska / Tongass Inset Projection (explicitly framed 54°N - 60°N, 130°W - 137°W)
      const akProj = d3.geoConicEqualArea()
        .parallels([55, 65])
        .rotate([133.5, 0])
        .center([0, 57.1])
        .scale(1550)
        .translate([96, 104])
        .clipExtent([[14, 14], [178, 190]]);

      // Draw base parchment land (clipped strictly to land)
      const westCanvasPath = d3.geoPath(westProj, ctx);
      ctx.fillStyle = "#e6dcc5";
      westStates.forEach((f) => {
        ctx.beginPath();
        westCanvasPath(f);
        ctx.fill();
      });

      // SE Alaska inset box background + parchment
      ctx.fillStyle = "#bfd3dc";
      ctx.fillRect(14, 14, 164, 176);
      if (akState) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(14, 14, 164, 176);
        ctx.clip();
        ctx.fillStyle = "#e6dcc5";
        ctx.beginPath();
        d3.geoPath(akProj, ctx)(akState);
        ctx.fill();
        ctx.restore();
      }

      // Build crisp SVG overlay (state borders + study regions + inset label)
      const svgNS = "http://www.w3.org/2000/svg";
      const makeSvgEl = (tag, attrs) => {
        const el = document.createElementNS(svgNS, tag);
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
        return el;
      };

      const westSvgPath = d3.geoPath(westProj);
      westStates.forEach((f) => {
        svg.appendChild(makeSvgEl("path", { d: westSvgPath(f) || "", class: "state-line" }));
      });

      // Inset frame & label (SE Alaska only)
      svg.appendChild(makeSvgEl("rect", { x: 14, y: 14, width: 164, height: 176, rx: 4, fill: "none", stroke: "#5c6f78", "stroke-width": 1.2 }));
      const akText = makeSvgEl("text", { x: 22, y: 29, class: "map-label" });
      akText.textContent = "SE ALASKA";
      svg.appendChild(akText);

      // Clip path for SE Alaska region overlay
      const defs = makeSvgEl("defs", {});
      const akClip = makeSvgEl("clipPath", { id: "ak-svg-clip" });
      akClip.appendChild(makeSvgEl("rect", { x: 14, y: 14, width: 164, height: 176, rx: 4 }));
      defs.appendChild(akClip);
      svg.appendChild(defs);

      // Sort largest polygons first so smaller regions sit on top for accurate hover
      const sortedFeatures = [...regionsGeo.features].sort(
        (a, b) => (b.properties?.Shape_Area || 0) - (a.properties?.Shape_Area || 0)
      );

      sortedFeatures.forEach((f) => {
        const id = f.properties?.id;
        if (!id || id === "Central Europe") return;
        // Guard against spherical winding inversion (> half the globe)
        if (d3.geoArea(f) > Math.PI) {
          if (f.geometry.type === "Polygon") {
            f.geometry.coordinates = f.geometry.coordinates.map((r) => [...r].reverse());
          } else if (f.geometry.type === "MultiPolygon") {
            f.geometry.coordinates = f.geometry.coordinates.map((p) =>
              p.map((r) => [...r].reverse())
            );
          }
        }
        const dStr = id === "Southeast Alaska"
          ? d3.geoPath(akProj)(f) || ""
          : westSvgPath(f) || "";
        const attrs = {
          d: dStr,
          class: "map-region",
          "data-region": id
        };
        if (id === "Southeast Alaska") {
          attrs["clip-path"] = "url(#ak-svg-clip)";
        }
        const pathEl = makeSvgEl("path", attrs);
        pathEl.addEventListener("mouseenter", () => {
          setMapHighlight(id, regionLabelMap[id] || id);
        });
        pathEl.addEventListener("mouseleave", () => {
          setMapHighlight(selectedRegion, selectedRegion ? regionLabelMap[selectedRegion] : "");
        });
        pathEl.addEventListener("click", () => {
          selectedRegion = selectedRegion === id ? "" : id;
          setMapHighlight(selectedRegion, selectedRegion ? regionLabelMap[selectedRegion] : "");
          updateList();
        });
        svg.appendChild(pathEl);
        regionPaths.push(pathEl);
      });

      // Fetch real AWS Terrarium DEM tiles (zoom 5) & render land-only hillshade
      const tileData = await fetchTerrariumTiles(
        [
          [-125, 31, -102, 49.5], // Western US
          [-137.5, 54.4, -129.5, 59.8] // SE Alaska / Tongass
        ],
        5
      );
      renderProjectedHillshade(ctx, W, H, westProj, westStates, tileData, 5, [165, 10, 550, 510]);
      if (akState) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(14, 14, 164, 176);
        ctx.clip();
        renderProjectedHillshade(ctx, W, H, akProj, [akState], tileData, 5, [14, 14, 178, 190]);
        ctx.restore();
      }
      } catch (mapErr) {
        console.error("Map init error:", mapErr);
        if (mapReadout) mapReadout.textContent = `Map error: ${mapErr.message}`;
      }
    }

    function updateList() {
      if (!listEl) return;
      const filtered = selectedRegion
        ? pubs.filter((p) => p.region === selectedRegion)
        : pubs;

      if (bannerEl && bannerNameEl) {
        if (selectedRegion) {
          bannerNameEl.textContent = regionLabelMap[selectedRegion] || selectedRegion;
          bannerEl.hidden = false;
        } else {
          bannerEl.hidden = true;
        }
      }

      listEl.innerHTML = filtered.length
        ? filtered.map(renderPubItem).join("")
        : `<div class="card"><p>No publications in this region.</p></div>`;

      listEl.querySelectorAll(".pub-item").forEach((item) => {
        const reg = item.dataset.region;
        const lbl = item.dataset.regionLabel;
        item.addEventListener("mouseenter", () => setMapHighlight(reg, lbl));
        item.addEventListener("focus", () => setMapHighlight(reg, lbl));
        item.addEventListener("mouseleave", () => {
          setMapHighlight(
            selectedRegion,
            selectedRegion ? regionLabelMap[selectedRegion] : ""
          );
        });
      });
    }

    function clearRegion() {
      selectedRegion = "";
      setMapHighlight("", "");
      updateList();
    }

    clearBtn?.addEventListener("click", clearRegion);
    resetMapBtn?.addEventListener("click", clearRegion);
    initAlbersMap();
    updateList();

    if (datasetsEl) {
      datasetsEl.innerHTML = (data.datasets || [])
        .map(
          (d) => `
          <article class="card">
            <span class="card-tag amber">${escapeHtml(d.repository)}</span>
            <h3>${escapeHtml(d.title)}</h3>
            <p>${escapeHtml(d.description)}</p>
            <a href="${escapeHtml(d.url)}" target="_blank" rel="noopener">Explore resource &rarr;</a>
          </article>`
        )
        .join("");
    }
  } catch (err) {
    console.error(err);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  renderHome();
  renderResearch();
  renderPeople();
  renderPublications();
});
