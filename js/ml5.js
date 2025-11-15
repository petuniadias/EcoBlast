import {pickUpTrash, startGame} from './game.js';

// ========================================
// 🎮 ML5
// ========================================

let video;
let handPose;
let hands = [];

//controlo da câmara
let camOn = false;

// impede que o jogo seja iniciado mais que uma vez
let gameStarted = false;

let wasHandOpen = false;

function gotHands(results) {
    hands = results;
}

export function turnCamOn() {
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            video.elt.srcObject = stream;
            handPose.detectStart(video.elt, gotHands);
            camOn = true;
        });
}

export function turnCamOff() {
    if (handPose) {
        handPose.detectStop();
    }

    if (video.elt.srcObject) {
        video.elt.srcObject.getTracks().forEach(track => track.stop());
    }

    camOn = false;
}

const ml5Sketch = (p) => {
    p.preload = () => {
    handPose = ml5.handPose({flipped: false}, p.VIDEO);
    }

    p.setup = () => {
        let ml5Canvas = p.createCanvas(240, 180);
        ml5Canvas.parent('ml5-video-container');
        video = p.createCapture(p.VIDEO, {video: true, audio: false, flipped: true}, videoLoaded);
        video.size(240,180);
        video.hide();

    }

    function videoLoaded() {
        handPose.detectStart(video.elt, gotHands);
        if (!gameStarted) {
            startGame();
            gameStarted = true;
        }
    }

    p.draw = () => {
        if (!camOn) {
            p.clear(0);
            return;
        }

        p.background(0);
        p.image(video, 0, 0, p.width, p.height);

        if (hands.length > 0) {
            let hand = hands[0];

            let index = hand.index_finger_tip;
            let thumb = hand.thumb_tip;

            p.noStroke();


            let d = p.dist(index.x, index.y, thumb.x, thumb.y);

            const isHandOpen = d > 10;

            if (isHandOpen && !wasHandOpen) {
                pickUpTrash();
            }

            wasHandOpen = isHandOpen;

            if (isHandOpen) {
                p.fill(255, 255, 0);
            } else {
                p.fill(255, 0, 255);
            }
            p.circle(index.x, index.y, 10);
            p.circle(thumb.x, thumb.y, 10);
        } else {
            wasHandOpen = false;
        }
    }
}
    
export function initML5() {
    // Cria a instância do p5, que executa o preload, setup e draw
    new p5(ml5Sketch); 
}