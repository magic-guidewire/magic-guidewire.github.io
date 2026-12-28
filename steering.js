(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const pairs = document.querySelectorAll(".pair-cell");
  let selected = document.querySelector(".pair-cell[aria-pressed=true]");
  const selectPair = button => {
    selected.setAttribute("aria-pressed", "false");
    selected = button;
    selected.setAttribute("aria-pressed", "true");
    for (const key of ["key", "reuse", "vector"]) byId("pair-" + key).textContent = button.dataset[key];
  };
  for (const button of pairs) {
    button.addEventListener("click", () => selectPair(button));
    button.addEventListener("keydown", event => {
      const delta = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -2, ArrowRight: 2 }[event.key];
      if (!delta) return;
      event.preventDefault();
      const next = Number(button.dataset.order) + delta;
      if (next < 0 || next >= 44 || (Math.abs(delta) === 1 && Math.floor(next / 2) !== Math.floor(Number(button.dataset.order) / 2))) return;
      const target = document.querySelector('[data-order="' + next + '"]');
      target.focus({preventScroll: true});
      selectPair(target);
    });
  }
  const box = byId("drift-plot"), slider = byId("time-step");
  const data = [JSON.parse(box.dataset.split), JSON.parse(box.dataset.equal)];
  const colors = ["#00766b", "#ac4515"];
  const fmt = n => n.toFixed(3);
  const tag = (name, props, parent, label) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [k, v] of Object.entries(props)) node.setAttribute(k, v);
    if (label !== undefined) node.textContent = label;
    parent.append(node);
    return node;
  };
  const svg = tag("svg", {role:"img","aria-label":"Cumulative lateral field error against Vector. The 14 + 4 line is higher at steps 1 through 13. It falls below the 9 + 9 line at step 14, when the image is taken."}, box);
  const y0 = 50;
  let w, h, left, right, bottom, line, dots;
  const x = k => left + k * (w - left - right) / 18;
  const y = v => bottom - v * (bottom - y0) / 3.5;
  function update() {
    const k = Number(slider.value);
    const phase = k === 14 ? " · exposure" : k === 18 ? " · delivery" : k === 0 ? " · start" : "";
    byId("time-index").textContent = "Step " + k + phase;
    byId("val-split").textContent = fmt(data[0][k]);
    byId("val-equal").textContent = fmt(data[1][k]);
    slider.setAttribute("aria-valuetext", "Step " + k + phase + ", split at exposure " + fmt(data[0][k]) + ", equal halves " + fmt(data[1][k]) + " millitesla steps");
    line.setAttribute("x1", x(k)); line.setAttribute("x2", x(k));
    dots.forEach((p, i) => {
      p.setAttribute("cx", x(k)); p.setAttribute("cy", y(data[i][k]));
    });
  }
  function draw() {
    w = Math.floor(box.getBoundingClientRect().width);
    if (!w) return;
    const thin = w < 480;
    h = thin ? 245 : 275;
    left = thin ? 24 : 37; right = thin ? 10 : 17; bottom = h - 32;
    svg.replaceChildren();
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("height", h);
    const label = (tx, ty, value, align = "middle", fill = "#435a70", weight = 400) =>
      tag("text", {x:tx,y:ty,fill,"font-size":thin ? 13 : 15, "text-anchor":align,"font-weight":weight}, svg, value);
    const segment = (x1,y1,x2,y2,stroke,attrs={}) => tag("line",{x1,y1,x2,y2,stroke,...attrs},svg);
    tag("rect",{x:x(14),y:y0,width:x(18)-x(14),height:bottom-y0,fill:"#e8f0f7"},svg);
    label(0,24,"RMS drift (mT·steps)","start");
    label(x(14)-4,39,"Exposure","end","#213e5c",600);
    label(x(18),22,"Delivery","end","#213e5c",600);
    for (let i=0;i<=3;i++) {
      segment(left,y(i),x(18),y(i),i ? "#e2e8ed" : "#9fb0bf");
      label(left-9,y(i)+5,i,"end");
    }
    for (const k of [0,3,6,9,12,14,18]) label(x(k),bottom+20,k,"middle","#405772",k===14 || k===18 ? 700 : 400);
    for (const k of [14,18]) segment(x(k),k===14 ? 36 : 27,x(k),bottom,"#69859e",{"stroke-dasharray":"3 3"});
    line = segment(left,y0,left,bottom,"#254664",{"stroke-width":"1.3"});
    data.forEach((row,i) => {
      tag("polyline",{points:row.map((v,k) => x(k)+","+y(v)).join(" "),fill:"none",stroke:colors[i],"stroke-width":thin ? 2.4 : 3,"stroke-linejoin":"round","stroke-dasharray":i ? "7 4" : "none"},svg);
    });
    dots = data.map((_,i)=>tag("circle",{r:i ? 3.4 : 5.8,stroke:i ? "#fff" : colors[i],"stroke-width":1.5,fill:i ? colors[i] : "#fff"},svg));
    slider.style.setProperty("--track-offset", (left+right-16)+"px");
    slider.style.setProperty("--track-start", (left-8)+"px");
    slider.parentElement.hidden = false; update();
  }
  function scrub(event) {
    const a = svg.getBoundingClientRect();
    slider.value = Math.max(0,Math.min(18,Math.round((event.clientX-a.left-left)/(w-left-right)*18)));
    update();
  }
  svg.addEventListener("pointerdown", scrub);
  svg.addEventListener("pointermove", event=>{ if (event.buttons === 1) scrub(event); });
  slider.addEventListener("input", update);
  draw();
  if ("ResizeObserver" in window) new ResizeObserver(() => {
    if (Math.floor(box.getBoundingClientRect().width) !== w) draw();
  }).observe(box);
  else window.addEventListener("resize",draw);
})();
