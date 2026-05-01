document.addEventListener("DOMContentLoaded", function() {
  const loader = document.getElementById("loader-wrapper");
  if (loader) {
    setTimeout(() => {
      loader.classList.add("loader-hidden");
    }, 1000); // Reduced delay to 1 second for better UX
  }

  // Disable right-click context menu
  document.addEventListener('contextmenu', event => event.preventDefault());

  // Disable specific keyboard shortcuts for copying
  document.addEventListener('keydown', function(e) {
    // Disable Ctrl+C, Ctrl+U (View Source), Ctrl+Shift+I (DevTools), Ctrl+S, etc.
    if (e.ctrlKey && (e.key === 'c' || e.key === 'u' || e.key === 's' || e.key === 'a' || e.key === 'x')) {
      e.preventDefault();
    }
    // Disable F12
    if (e.key === 'F12') {
      e.preventDefault();
    }
    // Disable Ctrl+Shift+I/J/C
    if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) {
      e.preventDefault();
    }
  });

  // Prevent copying via copy event
  document.addEventListener('copy', (e) => {
    e.preventDefault();
  });

  // Prevent dragging of images (optional but good for protection)
  document.addEventListener('dragstart', (e) => {
    if (e.target.nodeName === 'IMG') {
      e.preventDefault();
    }
  });
});

function w3_open() {
    document.getElementById("mySidebar").style.display = "block";
    document.getElementById("myOverlay").style.display = "block";
}

function w3_close() {
    document.getElementById("mySidebar").style.display = "none";
    document.getElementById("myOverlay").style.display = "none";
}

// Color wheel functionality
const colorPicker = document.getElementById('accent-color');
if (colorPicker) {
  colorPicker.addEventListener('input', (e) => {
    const hex = e.target.value;
    let hsl = hexToHSL(hex);

    // Dont allow any dark shade to be the colour (min lightness 40%)
    if (hsl.l < 40) {
      hsl.l = 40;
      // Update the color picker to match the adjusted color
      e.target.value = hslToHex(hsl.h, hsl.s, hsl.l);
    }

    const baseColor = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

    // Use the same hue for background but very desaturated for a cohesive look
    const themeHue = hsl.h;

    // Determine if we are in light or dark mode to set background lightness
    const isDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    let bgLightness, cardLightness, sidebarLightness;

    if (!isDarkMode) {
      bgLightness = 98;    // Very light
      cardLightness = 100; // Pure white
      sidebarLightness = 96;
    } else {
      bgLightness = 11;    // Match Slate 900
      cardLightness = 17;   // Match Slate 800
      sidebarLightness = 11;
    }

    const themeBg = `hsl(${themeHue}, ${Math.min(10, hsl.s)}%, ${bgLightness}%)`;
    const themeCard = `hsl(${themeHue}, ${Math.min(8, hsl.s)}%, ${cardLightness}%)`;
    const themeSidebar = `hsl(${themeHue}, ${Math.min(6, hsl.s)}%, ${sidebarLightness}%)`;

    // Update CSS variables
    const root = document.documentElement;
    root.style.setProperty('--accent-primary', baseColor);
    root.style.setProperty('--accent-secondary', `hsl(${hsl.h}, ${hsl.s}%, ${Math.max(0, hsl.l - 10)}%)`);
    root.style.setProperty('--accent-tertiary', `hsl(${hsl.h}, ${hsl.s}%, ${Math.min(100, hsl.l + 10)}%)`);

    // Update background variables with cohesive hue
    root.style.setProperty('--bg-color', themeBg);
    root.style.setProperty('--card-bg', themeCard);
    root.style.setProperty('--sidebar-bg', themeSidebar);
  });
}

// Project card image modal functionality
const reflectionCards = document.querySelectorAll('.reflection-section');
const clickableEvidence = document.querySelectorAll('.clickable-evidence');
const modal = document.getElementById('imageModal');
const modalContent = document.getElementById('modalContent');
const modalClose = document.querySelector('.portfolio-modal-close');

function showModal(evidence) {
  modalContent.innerHTML = '';

  evidence.forEach(item => {
    const wrapper = document.createElement('div');
    wrapper.className = 'modal-evidence-wrapper';

    const clone = item.cloneNode(true);
    wrapper.appendChild(clone);

    // Add caption if it exists in alt text
    if (item.tagName === 'IMG' && item.alt) {
      const caption = document.createElement('p');
      caption.className = 'modal-caption portfolio-text';
      caption.textContent = item.alt;
      wrapper.appendChild(caption);
    }

    modalContent.appendChild(wrapper);
  });

  if (modal) {
    modal.style.opacity = '0';
    modal.style.display = 'block';
    // Trigger reflow for transition
    modal.offsetHeight;
    modal.style.opacity = '1';
    document.body.style.overflow = 'hidden'; // Prevent scrolling background
  }
}

reflectionCards.forEach(card => {
  card.addEventListener('click', function() {
    const evidence = this.querySelectorAll('.project-img');
    showModal(evidence);
  });
});

clickableEvidence.forEach(wrapper => {
  wrapper.addEventListener('click', function(e) {
    e.stopPropagation(); // Prevent card click if inside a card
    const evidence = this.querySelectorAll('.project-img');
    showModal(evidence);
  });
});

if (modalClose) {
  modalClose.addEventListener('click', () => {
    if (modal) {
      modal.style.opacity = '0';
      setTimeout(() => {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
      }, 400); // Match CSS transition duration
    }
  });
}

if (modal) {
  window.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.style.opacity = '0';
      setTimeout(() => {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
      }, 400); // Match CSS transition duration
    }
  });
}

function hslToHex(h, s, l) {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hexToHSL(hex) {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = "0x" + hex[1] + hex[1];
    g = "0x" + hex[2] + hex[2];
    b = "0x" + hex[3] + hex[3];
  } else if (hex.length === 7) {
    r = "0x" + hex[1] + hex[2];
    g = "0x" + hex[3] + hex[4];
    b = "0x" + hex[5] + hex[6];
  }
  r /= 255; g /= 255; b /= 255;
  let cmin = Math.min(r, g, b),
      cmax = Math.max(r, g, b),
      delta = cmax - cmin,
      h = 0, s = 0, l = 0;

  if (delta === 0) h = 0;
  else if (cmax === r) h = ((g - b) / delta) % 6;
  else if (cmax === g) h = (b - r) / delta + 2;
  else h = (r - g) / delta + 4;

  h = Math.round(h * 60);
  if (h < 0) h += 360;

  l = (cmax + cmin) / 2;
  s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  s = +(s * 100).toFixed(1);
  l = +(l * 100).toFixed(1);

  return { h, s, l };
}
