let CELL = 20;
let COLS, ROWS;
let p1, p2;
let board;
let running = true;
let tickInterval = 150;
let lastTick = 0;

let motoAzul, motoRoja, gameOverImg, resetButtonImg;
let score1 = 0, score2 = 0;
let winner = null;
let gameOver = false;

let bgMusic; // 🎵 música de fondo
let musicStarted = false;

let gameOverSprite, resetButton;
let motoSize; // tamaño de las motos

function preload(){
  motoAzul = loadImage("moto_azul.png");
  motoRoja = loadImage("moto_roja.png");
  gameOverImg = loadImage("gameover.png");
  resetButtonImg = loadImage("reset.png"); 
  bgMusic = loadSound("Derezzed.mp3");
}

function setup(){
  createCanvas(windowWidth, windowHeight); // pantalla completa
  fullscreen(true); // modo pantalla completa

  COLS = floor(width/CELL);
  ROWS = floor(height/CELL);

  motoSize = CELL * 2.5; // agrandar motos

  gameOverSprite = createSprite(width/2, height/2 - 50);
  gameOverSprite.addImage(gameOverImg);
  gameOverSprite.scale = 0.7;
  gameOverSprite.visible = false;

  resetButton = createSprite(width/2, height/2 + 50);
  resetButton.addImage(resetButtonImg);
  resetButton.scale = 0.5;
  resetButton.visible = false;

  newRound();
}

function windowResized(){
  resizeCanvas(windowWidth, windowHeight); // ajusta si cambia el tamaño
  COLS = floor(width/CELL);
  ROWS = floor(height/CELL);
  newRound();
}

function newRound(){
  board = Array(COLS*ROWS).fill(0);
  p1 = new Player(1, int(COLS*0.25), int(ROWS/2), 'R', motoAzul, false);
  p2 = new Player(2, int(COLS*0.75), int(ROWS/2), 'L', motoRoja, false);
  board[idx(p1.x,p1.y)] = 1;
  board[idx(p2.x,p2.y)] = 2;
  running = true;
  winner = null;
  gameOver = false;

  gameOverSprite.visible = false;
  resetButton.visible = false;
}

function idx(x,y){ return y*COLS + x; }

class Player{
  constructor(id,x,y,dir,img,isAI){
    this.id=id;
    this.x=x; this.y=y;
    this.dir=dir;
    this.img=img;
    this.alive=true;
    this.nextDir=dir;
    this.isAI=isAI;
  }
  setDir(d){
    const opposite={L:'R',R:'L',U:'D',D:'U'};
    if(d===opposite[this.dir]) return;
    this.nextDir=d;
  }
  step(){
    if(!this.alive) return;
    this.dir=this.nextDir;
    if(this.dir==='L') this.x--; 
    if(this.dir==='R') this.x++;
    if(this.dir==='U') this.y--; 
    if(this.dir==='D') this.y++;

    if(this.x<0||this.x>=COLS||this.y<0||this.y>=ROWS || board[idx(this.x,this.y)]!==0){
      this.alive=false;
      return;
    }

    board[idx(this.x,this.y)] = this.id;
  }
}

function draw(){
  background(10);

  // 🎵 Iniciar música tras primer clic o tecla
  if(!musicStarted && (mouseIsPressed || keyIsPressed)){
    bgMusic.loop();
    bgMusic.setVolume(5.0);
    musicStarted = true;
  }

  if(running && millis()-lastTick>tickInterval){
    p1.step();
    p2.step();

    if(!p1.alive && !p2.alive){
      running=false;
      winner = "Empate";
    } else if(!p1.alive && p2.alive){
      running=false;
      winner = "Jugador 2";
      score2++;
    } else if(p1.alive && !p2.alive){
      running=false;
      winner = "Jugador 1";
      score1++;
    }

    if(!running){ 
      gameOver = true; 
      gameOverSprite.visible = true;
      resetButton.visible = true;

      // 🎵 Detener música al colisionar
      if(bgMusic.isPlaying()){
        bgMusic.stop();
      }
    }
    lastTick = millis();
  }

  // Dibujar tablero
  noStroke();
  for(let y=0; y<ROWS; y++){
    for(let x=0; x<COLS; x++){
      let v = board[idx(x,y)];
      if(v===1){ fill(0,200,255); rect(x*CELL,y*CELL,CELL,CELL); }
      if(v===2){ fill(242, 135, 5); rect(x*CELL,y*CELL,CELL,CELL); }
    }
  }

  // Dibujar motos más grandes
  if(p1.alive) image(motoAzul, p1.x*CELL, p1.y*CELL, motoSize, motoSize);
  if(p2.alive) image(motoRoja, p2.x*CELL, p2.y*CELL, motoSize, motoSize);

  // Marcador
  fill(255);
  textSize(20);
  textAlign(LEFT,TOP);
  text("Jugador 1: " + score1, 10, 10);
  text("Jugador 2: " + score2, 10, 35);

  // Mostrar ganador
  if(gameOver){
    fill(255);
    textAlign(CENTER);
    textSize(28);
    text("Ganador: " + winner, width/2, height/2 + 120);

    if(mousePressedOver(resetButton)){
      resetGame();
    }
  }

  drawSprites();
}

function keyPressed(){
  // Jugador 1 (flechas)
  if(key==='j') p1.setDir('L');
  if(key==='l') p1.setDir('R');
  if(key==='i') p1.setDir('U');
  if(key==='k') p1.setDir('D');

  // Jugador 2 (WASD)
  if(key==='a' || key==='A') p2.setDir('L');
  if(key==='d' || key==='D') p2.setDir('R');
  if(key==='w' || key==='W') p2.setDir('U');
  if(key==='s' || key==='S') p2.setDir('D');
}

function resetGame(){
  newRound();
  // 🎵 Reinicia la música si quieres que empiece de nuevo
  if(musicStarted && !bgMusic.isPlaying()){
    bgMusic.loop();
  }
}
