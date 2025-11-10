import {pickUpTrash, startGame} from './game.js';

// ========================================
// 🎮 ML5
// ========================================

let video;
let handPose;
let hands = [];

let wasHandOpen = false;

function mousePressed() {
    console.log("hands:w", hands);
}

function gotHands(results) {
    hands = results;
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
        startGame();
    }

    p.draw = () => {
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