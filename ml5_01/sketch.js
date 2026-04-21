let handPose;
let video;
let hands = [];

let targetPos;
let startTime;
let reactionTime = 0;
let gameState = "WAITING"; // WAITING, ACTIVE, RESULT
let bestTime = Infinity;

// 카운트다운 관련 변수
let waitStartTime;
let countdownVal = 3;

function preload() {
  handPose = ml5.handPose();
}

function setup() {
  createCanvas(640, 480);
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();
  handPose.detectStart(video, gotHands);
  
  targetPos = createVector(0, 0);
  textAlign(CENTER, CENTER);
  
  // 게임 시작 시 대기 시간 기록
  waitStartTime = millis();
}

function draw() {
  // 거울 모드
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0, width, height);
  scale(-1, 1);
  translate(-width, 0);

  if (gameState === "WAITING") {
    // 1. 카운트다운 계산 (3초부터 시작)
    let elapsed = millis() - waitStartTime;
    countdownVal = 3 - floor(elapsed / 1000);

    if (countdownVal > 0) {
      drawOverlay(countdownVal, color(0, 0, 0, 150));
    } else {
      // 카운트다운이 끝나고 0~2초 사이 랜덤하게 타겟 등장
      drawOverlay("집중!!!", color(255, 165, 0, 150)); 
      if (random() < 0.05) { // 프레임당 약 5% 확률로 등장
        spawnTarget();
      }
    }
  } 
  else if (gameState === "ACTIVE") {
    // 타겟 그리기 (강렬한 빨간색)
    fill(255, 0, 0);
    stroke(255);
    strokeWeight(4);
    ellipse(targetPos.x, targetPos.y, 60, 60);
    
    checkTouch();
  } 
  else if (gameState === "RESULT") {
    drawOverlay(`${reactionTime} ms`, color(0, 200, 0, 180));
    
    // 결과 화면을 2초간 보여준 후 다시 WAITING으로
    if (millis() - startTime > 2000 + reactionTime) { 
      gameState = "WAITING";
      waitStartTime = millis(); // 대기 시간 초기화
    }
  }

  drawUI();
}

function spawnTarget() {
  targetPos.x = random(100, width - 100);
  targetPos.y = random(100, height - 100);
  startTime = millis();
  gameState = "ACTIVE";
}

function checkTouch() {
  if (hands.length > 0) {
    let index = hands[0].keypoints[8];
    let indexX = width - index.x; // 거울 모드 보정
    
    // 손가락 위치 표시
    fill(0, 255, 0);
    noStroke();
    circle(indexX, index.y, 20);

    if (dist(indexX, index.y, targetPos.x, targetPos.y) < 50) {
      reactionTime = floor(millis() - startTime);
      if (reactionTime < bestTime) bestTime = reactionTime;
      gameState = "RESULT";
    }
  }
}

function drawOverlay(txt, col) {
  fill(col);
  rect(0, 0, width, height);
  fill(255);
  textSize(80); // 숫자를 더 크게!
  text(txt, width / 2, height / 2);
}

function drawUI() {
  // 상단 바 배경
  fill(0, 100);
  noStroke();
  rect(0, 0, width, 50);
  
  // 기록 표시
  fill(255);
  textSize(20);
  textAlign(LEFT, CENTER);
  text(`  최고 기록: ${bestTime === Infinity ? "-" : bestTime + "ms"}`, 10, 25);
  textAlign(CENTER, CENTER);
}

function gotHands(results) {
  hands = results;
}