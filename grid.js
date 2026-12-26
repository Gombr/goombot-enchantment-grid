'use strict';
const $ = selector => document.querySelector(selector);
const matrix = $('#matrix'), menu = $('#paint'), dialog = $('dialog'), tip = $('#tip');
const defaults = {hue:0, brightness:1, saturation:3, flipped:false, inverted:false, enchantAfter:false};
let settings = {...defaults}, saved = {...defaults};
let selected, season = 0, id = 0, revision = 0, complete = 0, timer, loaded = false, exact;
const colors = {Common:'#bfc3d6',Uncommon:'#39ff14',Rare:'#70bcff','Ultra Rare':'#cc9fff',
  Legendary:'#ffcb63',Mythic:'#ff83a6',exclusive:'#ff48f3',Combo:'#ffec44'};
const cells = [], workers = [];
let finisher, zoomed;

function listCards() {
  const list = $('#list');
  const term = $('#search').value.trim().toLowerCase();
  const matches = cards.filter(c => (!season || c.season === season) && c.name.toLowerCase().includes(term));
  $('#count').textContent = matches.length + ' / ' + cards.length;
  list.replaceChildren();
  list.scrollTop = 0;
  let group;
  for (const card of matches) {
    if (card.rarity !== group) {
      group = card.rarity;
      const title = document.createElement('h3');
      title.textContent = group;
      title.style.setProperty('--rarity',colors[group]);
      list.append(title);
    }
    const button = document.createElement('button');
    button.textContent = card.name;
    button.setAttribute('aria-current',card === selected);
    button.onclick = () => {
      $('#list [aria-current=true]')?.removeAttribute('aria-current');
      button.setAttribute('aria-current','true');
      $('aside').classList.remove('open');
      selectCard(card);
    };
    list.append(button);
  }
  if (!matches.length) list.textContent = 'No matching cards';
}
$('#search').oninput = listCards;
$('#search').onkeydown = event => {
  if (event.key !== 'Enter' || event.isComposing || event.repeat) return;
  const term = event.currentTarget.value.trim().toLowerCase();
  const results = Array.from(document.querySelectorAll('#list button'));
  const match = results.length === 1 ? results[0]
    : results.find(button => button.textContent.toLowerCase() === term);
  if (match) {
    event.preventDefault();
    match.click();
  }
};
for (const tab of document.querySelectorAll('nav button')) {
  tab.setAttribute('aria-label', +tab.dataset.season ? 'Season '+tab.dataset.season : 'All seasons');
  tab.setAttribute('aria-pressed',+tab.dataset.season === season);
  tab.onclick = () => {
    $('nav [aria-pressed=true]').setAttribute('aria-pressed',false);
    tab.setAttribute('aria-pressed',true);
    season = +tab.dataset.season;
    listCards();
  };
}
$('#browse').onclick = () => $('aside').classList.toggle('open');

function axis(text,kind) {
  const element = document.createElement('div');
  element.className = 'axis '+kind;
  element.textContent = text;
  matrix.append(element);
}
function buildMatrix() {
  axis('2nd →\n1st ↓','column row corner');
  for (const name of enchantments) axis(name,'column');
  for (const first of enchantments) {
    axis(first,'row');
    for (const second of enchantments) {
      const names = [first,second].filter(n => n !== 'None');
      const label = names.join(' + ') || 'No enchantments';
      const button = document.createElement('button');
      button.className = 'cell';
      button.setAttribute('aria-label',label);
      const img = new Image();
      img.alt = '';
      button.append(img);
      button.onpointerenter = event => {
        if (event.pointerType === 'touch' || dialog.open) return;
        tip.textContent = label;
        tip.hidden = false;
        const rect = button.getBoundingClientRect();
        tip.style.left = Math.max(4,Math.min(innerWidth-tip.offsetWidth-5,rect.left+(rect.width-tip.offsetWidth)/2))+'px';
        tip.style.top = Math.max(4,rect.top-tip.offsetHeight-3)+'px';
      };
      button.onpointerleave = () => tip.hidden = true;
      button.onclick = () => {
        if (!img.src) return;
        tip.hidden = true;
        zoomed = img;
        $('dialog img').src = img.src;
        $('dialog img').alt = selected.name;
        $('#caption').textContent = label;
        dialog.showModal();
      };
      cells.push({names,img});
      matrix.append(button);
    }
  }
}
dialog.onclick = () => dialog.close();
dialog.onclose = () => {
  zoomed = null;
  $('dialog img').removeAttribute('src');
};
matrix.onscroll = () => tip.hidden = true;

function updatePaint() {
  $('#hue').value = settings.hue;
  $('#degrees').value = settings.hue+'°';
  $('#brightness').value = settings.brightness;
  $('#multiplier').value = settings.brightness.toFixed(1)+'×';
  $('#saturation').value = settings.saturation;
  $('#order').selectedIndex = Number(settings.enchantAfter);
  for (const name of ['inverted','flipped']) $('#'+name).checked = settings[name];
  menu.classList.toggle('active',Object.keys(defaults).some(k => settings[k] !== defaults[k]));
  schedule(120);
}
for (const n of [-60,-30,-10,-1,1,10,30,60]) {
  const b = document.createElement('button');
  const delta = n > 0 ? '+'+n : String(n);
  b.dataset.action = 'hue_'+delta;
  b.textContent = delta+'°';
  $('#steps').append(b);
}
menu.oninput = ({target}) => {
  if (target.id === 'order') settings.enchantAfter = !!target.selectedIndex;
  else if (target.type === 'checkbox') settings[target.id] = target.checked;
  else settings[target.id] = Number(target.value);
  updatePaint();
};
menu.onclick = ({target}) => {
  if (target.dataset.action) {
    adjustPaint(settings,{customId:target.dataset.action});
    updatePaint();
  }
};
const panel = $('#paint section'), handle = $('#handle');
let position, drag;
function placePanel(x,y) {
  position = {
    x: Math.max(0, Math.min(x, innerWidth - panel.offsetWidth)),
    y: Math.max(0, Math.min(y, innerHeight - panel.offsetHeight))
  };
  panel.style.left = position.x + 'px';
  panel.style.top = position.y + 'px';
  panel.style.right = 'auto';
}
handle.onpointerdown = event => {
  if (event.button !== 0 || drag) return;
  const rect = panel.getBoundingClientRect();
  drag = {id:event.pointerId, dx:event.clientX - rect.left, dy:event.clientY - rect.top};
  handle.setPointerCapture(event.pointerId);
};
handle.onpointermove = event => {
  if (drag?.id === event.pointerId) placePanel(event.clientX - drag.dx, event.clientY - drag.dy);
};
handle.onlostpointercapture = () => { drag = null; };
function fitPanel() {
  if (position && menu.open) placePanel(position.x,position.y);
}
window.addEventListener('resize', fitPanel);
menu.ontoggle = () => {
  fitPanel();
  if (menu.open) {
    saved = {...settings};
    $('aside').classList.remove('open');
  }
};
$('#cancel').onclick = () => { settings = {...saved}; updatePaint(); menu.open = false; };
$('#confirm').onclick = () => menu.open = false;
document.addEventListener('pointerdown', e => {
  if (!menu.contains(e.target)) menu.open = false;
  if (!e.target.closest('aside,#browse')) $('aside').classList.remove('open');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { menu.open = false; $('aside').classList.remove('open'); }
});

function fail(message) {
  loaded = false;
  clearTimeout(timer);
  $('#progress').textContent = message || 'Rendering failed. Reload to try again.';
}
function selectCard(card) {
  selected = card;
  matrix.classList.toggle('framed',card.rarity !== 'exclusive');
  $('h2').textContent = card.name;
  $('#meta').textContent = (card.rarity === 'exclusive' ? 'Exclusive' : card.rarity);
  $('#meta').style.color = colors[card.rarity];
  $('#progress').textContent = 'Loading…';
  loaded = false;
  revision++;
  for (const {img} of cells) {
    if (img.src) URL.revokeObjectURL(img.src);
    img.removeAttribute('src');
  }
  finisher.postMessage({id:++id,card});
}
function schedule(delay = 0) {
  clearTimeout(timer);
  revision++;
  if (!loaded) return;
  complete = 0;
  $('#progress').textContent = 'Rendering…';
  for (const worker of workers) worker.tasks = [];
  timer = setTimeout(() => {
    // Keep cache ownership stable while painting the visible rows first.
    const viewport = matrix.getBoundingClientRect();
    const jobs = cells.map(({names,img},index) => {
      const rect = img.parentElement.getBoundingClientRect();
      const visible = rect.bottom > viewport.top && rect.top < viewport.bottom &&
        rect.right > viewport.left && rect.left < viewport.right;
      return {names,index,revision,settings,visible};
    });
    jobs.sort((a,b) => Number(b.visible) - Number(a.visible));
    for (const job of jobs) workers[job.index % workers.length].tasks.push(job);
    workers.forEach(next);
  },delay);
}
function next(worker) {
  if (!loaded || worker.busy || !worker.tasks.length) return;
  worker.busy = true;
  worker.postMessage(worker.tasks.shift());
}
function start() {
  buildMatrix();
  finisher = new Worker('finish.js');
  finisher.onerror = event => fail(event.message);
  finisher.onmessage = ({data}) => {
    if (data.id !== id || (data.revision != null && data.revision !== revision)) return;
    if (data.error) return fail(data.error);
    if (data.source) {
      exact = data.exact;
      for (const worker of workers) worker.postMessage({source:data.source,exclusive:selected.rarity === 'exclusive'});
      loaded = true;
      schedule();
      return;
    }
    const img = cells[data.index].img;
    if (img.src) URL.revokeObjectURL(img.src);
    img.src = URL.createObjectURL(data.blob);
    if (zoomed === img) $('dialog img').src = img.src;
    complete++;
    $('#progress').textContent = (complete === cells.length ? '81 previews' : complete+' / 81') +
      (exact ? '' : ' · Canvas fallback');
  };
  for (let i=0; i<Math.min(4,navigator.hardwareConcurrency || 2); i++) {
    const worker = new Worker('render.js');
    worker.tasks = [];
    worker.onerror = event => fail(event.message);
    worker.onmessage = ({data}) => {
      worker.busy = false;
      if (data.revision === revision) {
        if (data.error) return fail(data.error);
        finisher.postMessage({...data,id},[data.pixels.buffer]);
      }
      next(worker);
    };
    workers.push(worker);
  }
  selectCard(cards.find(c => c.name === 'Mario'));
  listCards();
}

// A first visit to a static host needs one controlled navigation for isolation.
async function boot() {
  if (!crossOriginIsolated && navigator.serviceWorker && !navigator.serviceWorker.controller) {
    try {
      await navigator.serviceWorker.register('./isolation.js');
      await navigator.serviceWorker.ready;
      if (navigator.serviceWorker.controller) return location.reload();
      await new Promise(resolve => {
        navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true});
        setTimeout(resolve,2000);
      });
      if (navigator.serviceWorker.controller) return location.reload();
    } catch (error) { console.warn(error); }
  }
  start();
}
boot();
