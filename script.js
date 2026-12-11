//new stuff: .getBoundingClientRect(); and textContent modifcation with `` template strings

const car = document.querySelector("#car");
const box = document.querySelector("#box");

const speedCounter = document.querySelector("#speed");
const loopCounter = document.querySelector("#loops");
const pointCounter = document.querySelector("#points");

const upgrades = document.querySelector("#upgrades");

const target = car;
const followers = [];
const gap = 40;

function addPet() {
	const newDiv = document.createElement("div");
	newDiv.classList.add("pet");
	newDiv.textContent = ":D";
	document.body.appendChild(newDiv);

	const pet = { el: newDiv, x: target.offsetLeft, y: target.offsetTop, bonus: 0 };
	followers.push(pet);

	const roll = setInterval(() => {
		newDiv.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
	}, 80);

	setTimeout(() => {
		clearInterval(roll);
		const hue = Math.random() * 360;
		newDiv.style.backgroundColor = `hsl(${hue}, 100%, 50%)`;

		const distFromRed = Math.min(hue, 360 - hue);
		pet.bonus = Math.round((2 - (distFromRed / 180) * 1.8) * 10) / 10;
		newDiv.textContent = `+${pet.bonus}`;

		mult = 1;
		followers.forEach((f) => mult += f.bonus);
	}, 1500);
}

let hard = false;

let cost = {
	speedup: 10,
	stuffup: 100,
	loopbuy: 100
}

let rebirthCost = [-1500, -750, -2000]

let position = 10;
let height = 0;

let speed = 0;
let points = 0;
let loops = 0;

let speedAdd = 1;
let pointAdd = 10;
let loopAdd = 1;

let v = 0;
let spin = 0;
let angle = 0;

let dead = false;
let collected = false;
let landed = true;

let mult = 1;
let expo = 1;

function move() {
	if (!dead) {
		position += speed / 100;
		if (position > 105) {
			position = -5;
			collected = false;
			loops += loopAdd;
		}

		if (spin > 0) {
			angle += (spin/36 + 2);
			spin -= (spin/36 + 2);
		} else if (spin < 0) {
			spin = 0;
		}
	}

	if (height > 0) {
		if (height >= 90) {
			die();
		}
		height += v;
		v -= 0.05;
		if (height <= 0) {
			height = 0;
			v = 0;
			const a = ((angle % 360) + 360) % 360;
			if ((a <= 30 || a >= 300) && !dead) {
				angle = 0;
				spin = 0;
			} else {
				die();
			}
		}
	}

	landed = (height === 0);
	car.style.left = `${position}%`;
	car.style.bottom = `${10 + height}%`;
	car.style.transform = `rotate(${angle}deg)`;

	speedCounter.textContent = `Speed: ${Math.round(speed)}`;
	pointCounter.textContent = `Stuff: ${points}`;
	loopCounter.textContent = `Loops: ${loops}`;

	for (const type in cost) {
		const button = upgrades.querySelector(`#${type} button`);
		const have = type === "loopbuy" ? loops : points;
		const unit = type === "loopbuy" ? "loops" : "stuffs";
		let status;
		if (!landed) {
			status = "LAND FIRST";
		} else if (have < cost[type]) {
			status = "TOO EXPENSIVE";
		} else {
			status = "BUY";
		}
		button.textContent = `${cost[type]} ${unit}: ${status}`;
	}

	let rebirthStatus;
	if (!landed) {
		rebirthStatus = "LAND FIRST";
	} else if (speed < rebirthCost[0] || loops < rebirthCost[1] || points < rebirthCost[2]) {
		rebirthStatus = "TOO EXPENSIVE";
	} else {
		rebirthStatus = "BUY";
	}
	upgrades.querySelector("#rebirth button").textContent = `${rebirthCost[0]} SPEED ${rebirthCost[1]} LOOPS ${rebirthCost[2]} STUFF: ${rebirthStatus}`;

	const carHitBox = car.getBoundingClientRect();
	const boxHitBox = box.getBoundingClientRect();
	if (!(carHitBox.top > boxHitBox.bottom || carHitBox.right < boxHitBox.left || carHitBox.bottom < boxHitBox.top || carHitBox.left > boxHitBox.right) && !collected) {get();}

	requestAnimationFrame(move);
}

function follow() {
	let leadX = target.offsetLeft;
	let leadY = target.offsetTop;

	const screenWidth = document.documentElement.clientWidth;
	const loopWidth = screenWidth * 1.1;

	followers.forEach((follower) => {
		let dx = leadX - follower.x;
		if (dx > loopWidth / 2) dx -= loopWidth;
		if (dx < -loopWidth / 2) dx += loopWidth;
		const dy = leadY - follower.y;
		const dist = Math.hypot(dx, dy);

		if (dist > gap) {
			const pull = (1 - gap / dist) * 0.03;
			follower.x += dx * pull;
			follower.y += dy * pull;
		}

		if (follower.x >= screenWidth * 1.05) follower.x -= loopWidth;
		if (follower.x < -screenWidth * 0.05) follower.x += loopWidth;

		follower.el.style.left = `${follower.x}px`;
		follower.el.style.top = `${follower.y}px`;

		leadX = follower.x;
		leadY = follower.y;
	});

	requestAnimationFrame(follow);
}

function die() {
	if (dead) return;
	dead = true;
	car.querySelector("img").src = "die.png";
	document.querySelector("#ground").style.backgroundColor = "red";
	const respawnSpeed = Math.floor(speed / 2);
	speed = 0;
	v = -1;

	if (!hard) {
		setTimeout(() => {
			dead = false;
			car.querySelector("img").src = "car.png";
			document.querySelector("#ground").style.backgroundColor = "";
			position = 10;
			height = 0;
			v = 0;
			spin = 0;
			angle = 0;
			collected = false;
			speed = respawnSpeed;
		}, 500);
	}
}

function toggle() {
	hard = !hard;
	alert(hard ? "set to hard mode" : "set to easy mode");
	document.querySelector("#mode").textContent = hard ? "CHANGE TO EASY" : "CHANGE TO HARD";
}

function get() {
	collected = true;
	points += pointAdd;
}

function buy(type) {
	if (landed) {
		if (type === "speedup" && points >= cost["speedup"]){
			points -= cost["speedup"];
			speedAdd += 1;
			cost["speedup"] *= 2;
		}
		if (type === "stuffup" && points >= cost["stuffup"]){
			points -= cost["stuffup"];
			pointAdd += 10;
			cost["stuffup"] *= 3;
			box.textContent = `+${pointAdd}`
		}
		if (type === "loopbuy" && loops >= cost["loopbuy"]){
			loops -= cost["loopbuy"];
			expo = Math.round((expo + 0.1) * 10) / 10;
			cost["loopbuy"] *= 2;
		}
		if (type === "rebirth" && speed >= rebirthCost[0] && loops >= rebirthCost[1] && points >= rebirthCost[2]) {
			position = 10;
			height = 0;
			v = 0;
			spin = 0;
			angle = 0;
			collected = false;
			speed = 0;
			loops = 0;
			points = 0;
			speedAdd = 1;
			pointAdd = 10;
			cost["speedup"] = 10;
			cost["stuffup"] = 100;
			box.textContent = "+10";
			addPet();
			rebirthCost = rebirthCost.map((c) => c + Math.floor(Math.random() * 50));
		}
	}
}


function clicky() {
	if (!dead) {
		v = 1.5;
		spin = 360;
		speed += (speedAdd * mult) ** expo;
	}
	if (height === 0) height = 0.1;
}

document.addEventListener("click", () => {
	clicky();
});
document.addEventListener("keydown", () => {
	if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") { clicky();};
});

requestAnimationFrame(move);
requestAnimationFrame(follow);