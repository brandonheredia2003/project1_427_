let video;
let prevImage;
let motionLevel = 0;
let prevMotionLevel = 0;
let particles = [];
let currentColor;
let messageActive = false;
let messageStartTime = 0;
let messageDuration = 5000; 
let motionThreshold = 5; 
let specialThreshold = 30; 

function setup() {
  createCanvas(windowWidth, windowHeight);
  video = createCapture(VIDEO);
  video.size(160, 120); 
  video.hide();
  prevImage = createImage(video.width, video.height);
  currentColor = color(100, 100, 255);
  textAlign(CENTER, CENTER);
}

function draw() {
  detectMotion();
  motionLevel = lerp(prevMotionLevel, motionLevel, 0.2);
  prevMotionLevel = motionLevel;


  if (motionLevel >= specialThreshold && !messageActive) {
    messageActive = true;
    messageStartTime = millis();
    motionLevel = 0;
  }

  
  background(0, 20);


  push();
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0, width, height);
  pop();
// message comes up when detects motion higher than 30
  if (messageActive) {
    fill(255, 150, 30, 220); 
    rect(0, height / 2 - 80, width, 160);
    fill(0);
    textSize(60);
    text("Take a second to calm down!", width / 2, height / 2);

    if (millis() - messageStartTime > messageDuration) {
      messageActive = false;
    }
  }

  if (!messageActive && motionLevel > 5) {
    currentColor = color(map(motionLevel, 5, 130, 70, 255), 87, 255);
    spawnParticles(4);
  } else if (!messageActive) {
    currentColor = color(50, 150, 100);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].display();
    particles[i].move();
    particles[i].life -= 2;
    if (particles[i].life < 0) particles.splice(i, 1);
  }

  fill(187);
  noStroke();
  textSize(50);
  text("Stress Level: " + int(motionLevel), 180, 80);
}

function detectMotion() {
  video.loadPixels();
  prevImage.loadPixels();

  let totalDiff = 0;
  let diffThreshold = 10; //change threshold to smaller so message gets triggered easier 

  for (let y = 0; y < video.height; y++) {
    for (let x = 0; x < video.width; x++) {
      let index = (x + y * video.width) * 4;
      let r = video.pixels[index];
      let g = video.pixels[index + 1];
      let b = video.pixels[index + 2];
      let pr = prevImage.pixels[index];
      let pg = prevImage.pixels[index + 1];
      let pb = prevImage.pixels[index + 2];
      let diff = abs((r + g + b) / 3 - (pr + pg + pb) / 3);
      if (diff > diffThreshold) totalDiff++;
    }
  }

  motionLevel = map(totalDiff, 0, video.width * video.height, 0, 100);
  motionLevel = constrain(motionLevel, 0, 100);

  prevImage.copy(video, 0, 0, video.width, video.height, 0, 0, video.width, video.height);
}

function spawnParticles(num) {
  for (let n = 0; n < num; n++) {
    let x = random(width);
    let y = random(height);
    let size = random(10, 50);
    particles.push(new EmotionParticle(x, y, currentColor, size));
  }
}

function EmotionParticle(x, y, col, size) {
  this.x = x;
  this.y = y;
  this.col = col;
  this.size = size;
  this.life = 255;

  this.display = function() {
    noStroke();
    fill(red(this.col), green(this.col), blue(this.col), this.life);
    ellipse(this.x, this.y, this.size);
  }

  this.move = function() {
    this.x += random(-2, 2);
    this.y += random(-2, 2);
  }
}