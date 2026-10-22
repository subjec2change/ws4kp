import Setting from './utils/setting.mjs';

const foregrounds = { white: '#ffffff', yellow: '#ffff00', cyan: '#00ffff', black: '#000000' };
const backgrounds = { black: '#000000', navy: '#000080', 'dark-red': '#702323', white: '#ffffff' };
let ticker;
let track;
let accessibleText;
let warning;
let animation;
let frame;
let renderedText = '';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Repeat short messages to fill the band; identical groups make the loop seamless.
const animate = () => {
	cancelAnimationFrame(frame);
	frame = requestAnimationFrame(() => {
		animation?.cancel();
		track.replaceChildren();
		if (ticker.hidden || reducedMotion.matches) return;
		const group = document.createElement('span');
		group.className = 'custom-ticker-group';
		const message = document.createElement('span');
		message.className = 'custom-ticker-message';
		message.textContent = renderedText;
		group.append(message);
		track.append(group);
		const messageWidth = message.offsetWidth;
		if (!messageWidth) return;
		const copies = Math.ceil(ticker.clientWidth / messageWidth);
		for (let i = 1; i < copies; i += 1) group.append(message.cloneNode(true));
		const distance = group.offsetWidth;
		track.append(group.cloneNode(true));
		animation = track.animate([
			{ transform: 'translateX(0)' },
			{ transform: `translateX(-${distance}px)` },
		], { duration: distance * 10, iterations: Infinity, easing: 'linear' });
	});
};

const updateColors = () => {
	if (!ticker) return;
	// Normalize invalid URL/storage values, including controls and persistence.
	if (!Object.hasOwn(foregrounds, customTextColor.value)) {
		customTextColor.value = 'white';
		return;
	}
	if (!Object.hasOwn(backgrounds, customTextBackground.value)) {
		customTextBackground.value = 'black';
		return;
	}
	ticker.style.color = foregrounds[customTextColor.value];
	ticker.style.backgroundColor = backgrounds[customTextBackground.value];
	const lowContrast = (customTextColor.value === 'black') !== (customTextBackground.value === 'white');
	warning.hidden = !customTextEnable.value || !lowContrast;
};

const update = () => {
	if (!ticker) return;
	const text = String(customText.value ?? '').split('|').map((part) => part.trim()).filter(Boolean).join(' • ');
	const active = customTextEnable.value && text.length > 0;
	const changed = ticker.hidden === active || text !== renderedText;
	ticker.hidden = !active;
	accessibleText.textContent = text;
	renderedText = text;
	[customText, customTextColor, customTextBackground].forEach((setting) => {
		setting.element.hidden = !customTextEnable.value;
	});
	updateColors();
	if (changed) {
		document.querySelector('#divTwc').style.setProperty('--custom-ticker-height', active ? '44px' : '0px');
		window.dispatchEvent(new Event('custom-ticker-layout'));
		animate();
	}
};

const customText = new Setting('customText', {
	name: 'Custom Text', defaultValue: '', type: 'string', changeAction: update,
	placeholder: 'Text to scroll (separate messages with |)',
});
const customTextEnable = new Setting('customTextEnable', {
	name: 'Enable Custom Text', defaultValue: false, changeAction: update,
});
const customTextColor = new Setting('customTextColor', {
	name: 'Custom Text Color', type: 'select', defaultValue: 'white',
	values: [['white', 'White'], ['yellow', 'Yellow'], ['cyan', 'Cyan'], ['black', 'Black']],
	changeAction: updateColors,
});
const customTextBackground = new Setting('customTextBackground', {
	name: 'Custom Text Background', type: 'select', defaultValue: 'black',
	values: [['black', 'Black'], ['navy', 'Navy'], ['dark-red', 'Dark red'], ['white', 'White']],
	changeAction: updateColors,
});

document.addEventListener('DOMContentLoaded', () => {
	const settingsSection = document.querySelector('#settings');
	settingsSection.append(customTextEnable.generate(), customText.generate(), customTextColor.generate(), customTextBackground.generate());
	document.querySelector('#settings-customText-string').setAttribute('aria-label', 'Custom text; separate messages with a pipe');
	[customTextColor, customTextBackground].forEach((setting) => {
		setting.element.htmlFor = setting.elemId;
	});
	warning = document.createElement('p');
	warning.id = 'custom-ticker-contrast';
	warning.setAttribute('role', 'status');
	warning.textContent = 'Low contrast: choose light text on a dark background, or black on white.';
	settingsSection.append(warning);
	ticker = document.querySelector('#custom-ticker');
	track = ticker.querySelector('.custom-ticker-track');
	accessibleText = ticker.querySelector('.custom-ticker-text');
	update();
	new ResizeObserver(animate).observe(ticker);
	reducedMotion.addEventListener('change', animate);
	document.fonts.ready.then(animate);
	document.fonts.addEventListener('loadingdone', animate);
});
