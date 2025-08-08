let canvas;
let currentData = null;
let particles = [];

let dataDisplayElement;
let dogBtn;
let clearBtn;

function setup() {
	canvas = createCanvas(800, 600);
	canvas.parent('canvas-container');

	dataDisplayElement = document.getElementById('data-display');
	dogBtn = document.getElementById('dogBtn');
	clearBtn = document.getElementById('clearBtn');

	dogBtn.addEventListener('click', () => fetchDogData());
	clearBtn.addEventListener('click', () => clearCanvas());

	document.addEventListener('keydown', handleKeyPress);

	for (let i = 0; i < 30; i++) {
		particles.push(new Particle());
	}
}

function draw() {
	background(240);

	drawParticles();

	if (currentData) {
		drawData();
	}

	handleMouseInteraction();
}

class Particle {
	constructor() {
		this.x = random(width);
		this.y = random(height);
		this.vx = random(-1, 1);
		this.vy = random(-1, 1);
		this.size = random(3, 6);
		this.color = color(random(100, 200), random(100, 200), random(200, 255), 100);
	}

	update() {
		this.x += this.vx;
		this.y += this.vy;

		if (this.x < 0 || this.x > width) this.vx *= -1;
		if (this.y < 0 || this.y > height) this.vy *= -1;
	}

	display() {
		noStroke();
		fill(this.color);
		ellipse(this.x, this.y, this.size);
	}
}

function drawParticles() {
	particles.forEach((particle) => {
		particle.update();
		particle.display();
	});
}

function drawData() {
	if (!currentData) return;

	push();
	translate(width / 2, height / 2);

	if (currentData.type === 'dog') {
		drawDogData();
	}

	pop();
}

function drawDogData() {
	textAlign(CENTER, CENTER);
	textSize(24);
	fill(0);
	text('perrito xd', 0, -200);

	if (currentData.image) {
		imageMode(CENTER);
		image(currentData.image, 0, 0, 200, 200);
	}

	textSize(12);
	fill(100);
	text('URL: ' + currentData.message, 0, 150);
}

function handleMouseInteraction() {
	if (mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
		if (frameCount % 5 === 0) {
			for (let i = 0; i < 2; i++) {
				particles.push(new Particle());
				particles[particles.length - 1].x = mouseX + random(-20, 20);
				particles[particles.length - 1].y = mouseY + random(-20, 20);
				particles[particles.length - 1].color = color(255, 100, 100, 150);
				particles[particles.length - 1].size = random(4, 8);
			}
		}

		if (particles.length > 80) {
			particles.splice(0, 5);
		}
	}
}

function handleKeyPress(event) {
	switch (event.key.toLowerCase()) {
		case 'd':
			fetchDogData();
			break;
		case ' ':
			event.preventDefault();
			clearCanvas();
			break;
	}
}

async function fetchDogData() {
	try {
		const response = await fetch('https://dog.ceo/api/breeds/image/random');
		const data = await response.json();

		if (data.status === 'success') {
			const img = loadImage(
				data.message,
				() => {
					currentData = {
						type: 'dog',
						message: data.message,
						image: img,
					};
					displayData(data);
				},
				() => {
					currentData = {
						type: 'dog',
						message: data.message,
						image: null,
					};
					displayData(data);
				}
			);
		} else {
			throw new Error('Error en la respuesta de la API');
		}
	} catch (error) {
		console.error('Error al obtener datos del perro:', error.message);
	}
}

function displayData(data) {
	const jsonString = JSON.stringify(data, null, 2);
	dataDisplayElement.textContent = jsonString;
	dataDisplayElement.className = 'data-display success';
}

function clearCanvas() {
	currentData = null;
	dataDisplayElement.textContent = '';
	dataDisplayElement.className = 'data-display';
}
