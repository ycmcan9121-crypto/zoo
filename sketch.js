// === 전역 변수 ===
let player;
let animals = [];
let tamedAnimals = [];
let gameState = "street"; // street | sky | win | gameover
let restartButton;

let animalTypes = ["코끼리", "고양이", "강아지", "사슴", "사자", "코뿔소", "늑대"];
let heavyAnimals = []; // 무거운 동물 목록

function setup() {
  let canvas = createCanvas(800, 400);
  canvas.parent("game-container");
  player = new Player();

  // 30% 확률로 무거운 동물 선정
  heavyAnimals = randomHeavyAnimals(animalTypes);

  spawnAnimals();
}

function draw() {
  backgroundScene();

  if (gameState === "street") {
    player.update();
    player.show();

    // 동물 이동 및 표시
    for (let a of animals) {
      a.move();
      a.show();
    }

    // 길들인 동물 따라오기
    for (let i = 0; i < tamedAnimals.length; i++) {
      let t = tamedAnimals[i];
      t.follow(player, i);
      t.show();
    }

    // 모든 동물 길들이면 하늘로 이동
    if (tamedAnimals.length >= 5) {
      goToSky();
    }
  }

  if (gameState === "sky") {
    player.fly();
    player.show();

    for (let t of tamedAnimals) {
      t.flyFollow(player);
      t.show();
    }

    if (player.y < -200) {
      // 하늘 끝까지 날아감
      gameState = "win";
    }
  }

  if (gameState === "win") {
    background("lightblue");
    textSize(32);
    fill(0);
    textAlign(CENTER, CENTER);
    text("🎉 축하합니다! 동물들과 함께 하늘을 날았습니다! 🎉", width / 2, height / 2);
  }

  if (gameState === "gameover") {
    background("gray");
    textSize(32);
    fill(255, 0, 0);
    textAlign(CENTER, CENTER);
    text("💥 너무 무거운 동물이 있어 하늘로 날지 못했어요 💥", width / 2, height / 2 - 40);
    restartButton.show();
  }
}

// === 배경 ===
function backgroundScene() {
  if (gameState === "street") {
    background(180, 200, 220);
    fill(100);
    rect(0, height - 60, width, 60);
  } else if (gameState === "sky") {
    background(135, 206, 235);
  }
}

// === 플레이어 클래스 ===
class Player {
  constructor() {
    this.x = width / 2;
    this.y = height - 80;
    this.speed = 4;
  }

  update() {
    if (keyIsDown(LEFT_ARROW)) this.x -= this.speed;
    if (keyIsDown(RIGHT_ARROW)) this.x += this.speed;
    this.x = constrain(this.x, 20, width - 20);
  }

  show() {
    fill(50, 100, 200);
    rectMode(CENTER);
    rect(this.x, this.y, 20, 40);
  }

  fly() {
    this.y -= 2;
  }
}

// === 동물 클래스 ===
class Animal {
  constructor(type) {
    this.type = type;
    this.x = 0;
    this.y = height - 80;
    this.speed = random(1, 2);
    this.isTamed = false;
    this.color = color(random(100,255), random(100,255), random(100,255));
  }

  move() {
    if (!this.isTamed) {
      this.x += this.speed;
      if (this.x > width + 50) {
        this.x = -50;
      }
    }
  }

  show() {
    fill(this.color);
    ellipse(this.x, this.y, 40, 30);
    fill(0);
    textSize(12);
    textAlign(CENTER);
    text(this.type, this.x, this.y - 20);
  }

  follow(player, index) {
    this.isTamed = true;
    let targetX = player.x - 60 - index * 40;
    this.x = lerp(this.x, targetX, 0.05);
    this.y = height - 80;
  }

  flyFollow(player) {
    let targetX = player.x - 60 - tamedAnimals.indexOf(this) * 40;
    let targetY = player.y + 40;
    this.x = lerp(this.x, targetX, 0.1);
    this.y = lerp(this.y, targetY, 0.1);
  }
}

// === 동물 스폰 ===
function spawnAnimals() {
  animals = [];
  for (let i = 0; i < 7; i++) {
    let a = new Animal(animalTypes[i]);
    a.x = random(-400, 0);
    animals.push(a);
  }
}

// === 무거운 동물 선택 ===
function randomHeavyAnimals(list) {
  let count = floor(list.length * 0.3);
  return shuffle(list).slice(0, count);
}

// === 키 입력 ===
function keyPressed() {
  if (key === " ") {
    for (let a of animals) {
      if (!a.isTamed && dist(player.x, player.y, a.x, a.y) < 40) {
        a.isTamed = true;
        tamedAnimals.push(a);
        break;
      }
    }
  }
}

// === 하늘로 이동 ===
function goToSky() {
  let hasHeavy = tamedAnimals.some(a => heavyAnimals.includes(a.type));
  if (hasHeavy) {
    gameState = "gameover";
    restartButton = createButton("🔄 다시 시작");
    restartButton.position(width / 2 - 50, height / 2 + 20);
    restartButton.mousePressed(restartGame);
  } else {
    gameState = "sky";
  }
}

// === 게임 리셋 ===
function restartGame() {
  restartButton.remove();
  gameState = "street";
  player = new Player();
  tamedAnimals = [];
  spawnAnimals();
  heavyAnimals = randomHeavyAnimals(animalTypes);
}
