const business = { phone: '', email: '' };

const jobs = {
  csap: ['Csaptelep vagy szelep cseréje', 'Régi szerelvény leszerelése', 'Új csaptelep vagy szelep és tömítések', 'Beszerelés és szivárgásellenőrzés'],
  cso: ['Vízvezeték javítása', 'Hiba helyének felmérése', 'Csőszakasz és csatlakozók', 'Javítás és próba'],
  wc: ['WC-tartály szerelése', 'Öblítő- vagy töltőszelep ellenőrzése', 'Szükséges alkatrészek', 'Szerelés és öblítési próba'],
  bekotes: ['Gép vagy mosdó bekötése', 'Vízkiállás és csatlakozások ellenőrzése', 'Bekötőelemek', 'Csatlakoztatás és működési próba']
};

const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
nav.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const price = document.querySelector('#price');
const items = document.querySelector('#price-items');
function showPriceItems() {
  items.replaceChildren(...jobs[price.value].slice(1).map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
}
price.addEventListener('change', showPriceItems);
showPriceItems();
document.querySelector('#price-cta').addEventListener('click', () => {
  document.querySelector('#job').value = price.value;
});

const projects = [
  { title: 'Fürdőszobai csaptelep cseréje', location: '' },
  { title: 'Mosogató alatti csövek cseréje', location: '' },
  { title: 'Falba épített WC-tartály szerelése', location: '' }
];
const gallery = document.querySelector('#gallery');
const comparison = gallery.querySelector('.comparison');
gallery.querySelector('.close').addEventListener('click', () => gallery.close());
gallery.addEventListener('click', event => {
  if (event.target !== gallery) return;
  const bounds = gallery.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) gallery.close();
});

function projectImage(project, index, state) {
  const image = new Image();
  image.src = project[state === 0 ? 'before' : 'after'] || 'assets/project-' + index + '-' + state + '.jpg';
  image.alt = project.title + (state === 0 ? ' a munka előtt' : ' a munka után');
  image.loading = 'lazy';
  return image;
}

projects.forEach((project, index) => {
  const caption = project.location || 'Illusztráció · előtte és utána';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'project';
  button.setAttribute('aria-haspopup', 'dialog');
  const label = document.createElement('span');
  label.className = 'project-text';
  const title = document.createElement('strong');
  title.textContent = project.title;
  const detail = document.createElement('small');
  detail.textContent = caption;
  label.append(title, detail);
  button.append(projectImage(project, index, 1), label);
  button.addEventListener('click', () => {
    gallery.querySelector('h2').textContent = project.title;
    gallery.querySelector('#gallery-location').textContent = caption;
    comparison.replaceChildren(...['Előtte', 'Utána'].map((state, imageIndex) => {
      const figure = document.createElement('figure');
      const heading = document.createElement('figcaption');
      heading.textContent = state;
      figure.append(heading, projectImage(project, index, imageIndex));
      return figure;
    }));
    gallery.showModal();
  });
  document.querySelector('#projects').append(button);
});

for (const [type, value] of Object.entries(business)) {
  if (!value) continue;
  const link = document.createElement('a');
  link.href = type === 'phone' ? 'tel:' + value.replace(/[^\d+]/g, '') : 'mailto:' + value;
  link.textContent = value;
  document.querySelector('#business-' + type).replaceChildren(link);
}

const form = document.querySelector('#quote');
const status = document.querySelector('#form-status');
if (business.email) {
  document.querySelector('#form-button').textContent = 'Megnyitás e-mailben';
  document.querySelector('#form-note').textContent = 'Adjon meg legalább egy elérhetőséget. A küldést a levelezőprogramban tudja befejezni.';
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const phone = data.get('phone').trim();
  const email = data.get('email').trim();
  if (!phone && !email) {
    status.textContent = 'Adjon meg telefonszámot vagy e-mail-címet.';
    form.elements.phone.focus();
    return;
  }
  const lines = [
    'Név: ' + data.get('name').trim(),
    'Település: ' + data.get('town').trim(),
    'Telefonszám: ' + (phone || '–'),
    'E-mail: ' + (email || '–'),
    'Munkatípus: ' + form.elements.job.selectedOptions[0].textContent,
    '',
    data.get('message').trim()
  ];
  const message = lines.join('\r\n');
  if (business.email) {
    location.href = 'mailto:' + business.email + '?subject=' +
      encodeURIComponent('Vízszerelési ajánlatkérés') + '&body=' + encodeURIComponent(message);
    status.textContent = 'A küldést a levelezőprogramban fejezheti be.';
    return;
  }
  const download = document.createElement('a');
  download.href = URL.createObjectURL(new Blob([message], { type: 'text/plain;charset=utf-8' }));
  download.download = 'vizszereles-ajanlatkeres.txt';
  download.click();
  setTimeout(() => URL.revokeObjectURL(download.href), 1000);
  status.textContent = 'Az ajánlatkérés letöltése elindult.';
});
