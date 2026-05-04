let capture;
let posenet;
let singlePose, skeleton;

// -------- STATE --------
let mode = "pushup"; // "pushup" or "jumping"
let pushupCount = 0;
let jumpingJackCount = 0;

let pushupStage = "up";
let jumpingStage = "down";

// -------- SETUP --------
function setup() {
    createCanvas(900, 600);

    capture = createCapture(VIDEO);
    capture.size(900, 600);
    capture.hide();

    posenet = ml5.poseNet(capture, modelLoaded);
    posenet.on('pose', receivedPoses);
}

function receivedPoses(poses){
    if(poses.length > 0){
        singlePose = poses[0].pose;
        skeleton = poses[0].skeleton;
    }
}

function modelLoaded() {
    console.log("PoseNet Loaded");
}

// -------- UTILS --------
function calculateAngle(A, B, C) {
    let AB = dist(A.x, A.y, B.x, B.y);
    let BC = dist(B.x, B.y, C.x, C.y);
    let AC = dist(A.x, A.y, C.x, C.y);

    let angle = acos((AB*AB + BC*BC - AC*AC) / (2 * AB * BC));
    return degrees(angle);
}

// -------- DRAW --------
function draw() {
    image(capture, 0, 0);

    if(singlePose){

        drawSkeleton();

        if(mode === "pushup"){
            detectPushup();
        } else if(mode === "jumping"){
            detectJumpingJack();
        }

        drawUI();
    }
}

// -------- DRAW SKELETON --------
function drawSkeleton(){
    fill(255,0,0);
    noStroke();

    for(let i=0; i<singlePose.keypoints.length; i++){
        ellipse(
            singlePose.keypoints[i].position.x,
            singlePose.keypoints[i].position.y,
            10
        );
    }

    stroke(255);
    for(let j=0; j<skeleton.length; j++){
        line(
            skeleton[j][0].position.x,
            skeleton[j][0].position.y,
            skeleton[j][1].position.x,
            skeleton[j][1].position.y
        );
    }
}

// -------- PUSHUP LOGIC --------
function detectPushup(){

    let shoulder = singlePose.leftShoulder;
    let elbow = singlePose.leftElbow;
    let wrist = singlePose.leftWrist;

    if(shoulder && elbow && wrist){

        let angle = calculateAngle(shoulder, elbow, wrist);

        // DOWN
        if(angle < 90 && pushupStage === "up"){
            pushupStage = "down";
        }

        // UP + COUNT
        if(angle > 160 && pushupStage === "down"){
            pushupStage = "up";
            pushupCount++;
        }

        fill(0,255,0);
        textSize(20);
        text("Elbow Angle: " + floor(angle), 20, 90);
    }
}

// -------- JUMPING JACK LOGIC --------
function detectJumpingJack(){

    let leftWrist = singlePose.leftWrist;
    let rightWrist = singlePose.rightWrist;

    let leftAnkle = singlePose.leftAnkle;
    let rightAnkle = singlePose.rightAnkle;

    if(leftWrist && rightWrist && leftAnkle && rightAnkle){

        let handDistance = dist(leftWrist.x, leftWrist.y, rightWrist.x, rightWrist.y);
        let legDistance = dist(leftAnkle.x, leftAnkle.y, rightAnkle.x, rightAnkle.y);

        // OPEN
        if(handDistance > 200 && legDistance > 150 && jumpingStage === "down"){
            jumpingStage = "up";
        }

        // CLOSE + COUNT
        if(handDistance < 100 && legDistance < 80 && jumpingStage === "up"){
            jumpingStage = "down";
            jumpingJackCount++;
        }

        fill(0,255,255);
        textSize(20);
        text("Hand Dist: " + floor(handDistance), 20, 120);
    }
}

// -------- UI DASHBOARD --------
function drawUI(){

    // background panel
    fill(0,0,0,150);
    rect(0,0,250,150);

    fill(255);
    textSize(18);

    text("MODE: " + mode.toUpperCase(), 20, 30);
    text("Pushups: " + pushupCount, 20, 60);
    text("Jumping Jacks: " + jumpingJackCount, 20, 90);

    textSize(14);
    text("Press P → Pushup", 20, 120);
    text("Press J → Jumping Jack", 20, 140);
}

// -------- KEY CONTROL --------
function keyPressed(){
    if(key === 'P' || key === 'p'){
        mode = "pushup";
    }
    if(key === 'J' || key === 'j'){
        mode = "jumping";
    }
}