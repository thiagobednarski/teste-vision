const canvas = document.getElementById('visionCanvas');
const ctx = canvas.getContext('2d');
const result = document.getElementById('result');


const totalSlices = 8;
const totalRounds = 9;

let currentRound = 1;
let openSlice = 0;
let score = 0;
let showIndicator = null;
let hoverSlice = null;
let selectedSlice = null;

// Anel inferior
const largeRadius = 150;
const largeSliceWidth = 40;
const paddingAngle = 0.015;

// Anel superior
const smallRadiusStart = 5;
const smallRadiusMin = 1.5;
const smallSliceWidth = 2;
const modelYOffset = 250;
let smallRadius = smallRadiusStart;

// Função para desenhar o anel inferior (mantida original, hover leve)
function drawRing(centerX, centerY, radius, width, openIndex, totalSlices, highlightIndex = null){
    const sliceAngle = (2*Math.PI)/totalSlices;
    for(let i=0;i<totalSlices;i++){
        const startAngle = i*sliceAngle + paddingAngle;
        const endAngle = (i+1)*sliceAngle - paddingAngle;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.lineWidth = width;

        if(i===openIndex){
            ctx.strokeStyle = "#fff"; // abertura anel superior
        } else if(i===highlightIndex){
            ctx.strokeStyle = "#D90404"; // hover leve
        } else if(i===selectedSlice){
            ctx.strokeStyle = "#00a550"; // seleção clicada
        } else {
            ctx.strokeStyle = "#000"; // cor normal
        }
        ctx.stroke();
    }
}

// Função para desenhar o anel superior (corrigida para não aumentar grossura)
function drawUpperRing(centerX, centerY, radius, width, openIndex, totalSlices){
    const sliceAngle = (2*Math.PI)/totalSlices;
    
    // Ajuste da grossura para manter proporção e nunca aumentar
    let adjustedWidth = Math.min(width, radius / 4); // nunca maior que 1/4 do raio

    for(let i=0; i<totalSlices; i++){
        const startAngle = i*sliceAngle + paddingAngle;
        const endAngle = (i+1)*sliceAngle - paddingAngle;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.lineWidth = adjustedWidth;

        if(i === openIndex){
            ctx.strokeStyle = "#fff"; // abertura
        } else {
            ctx.strokeStyle = "#000"; // fatia normal
        }
        ctx.stroke();
    }
}

// Indicador V/X
function drawIndicator(centerX, centerY){
    if(!showIndicator) return;
    ctx.beginPath();
    if(showIndicator==='V'){
        ctx.fillStyle="green";
        ctx.arc(centerX, centerY,30,0,2*Math.PI);
        ctx.fill();
        ctx.fillStyle="#fff";
        ctx.font="40px Arial";
        ctx.textAlign="center";
        ctx.textBaseline="middle";
        ctx.fillText("✓", centerX, centerY);
    } else if(showIndicator==='X'){
        ctx.fillStyle="red";
        ctx.arc(centerX, centerY,30,0,2*Math.PI);
        ctx.fill();
        ctx.fillStyle="#fff";
        ctx.font="40px Arial";
        ctx.textAlign="center";
        ctx.textBaseline="middle";
        ctx.fillText("✗", centerX, centerY);
    }
}

// Desenha o teste
function drawTest(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const centerX = canvas.width/2;
    const centerY = canvas.height/2 + 80;

    openSlice = Math.floor(Math.random()*totalSlices);
    showIndicator = null;
    hoverSlice = null;
    selectedSlice = null;

    // Anel inferior
    drawRing(centerX, centerY, largeRadius, largeSliceWidth, null, totalSlices, hoverSlice);

    // Anel superior (corrigido)
    drawUpperRing(centerX, centerY-modelYOffset, smallRadius, smallSliceWidth, openSlice, totalSlices);
}

// Atualiza anel superior por rodada
function updateUpperRing(){
    const shrinkPerRound = (smallRadiusStart - smallRadiusMin)/(totalRounds-1);
    smallRadius = smallRadiusStart - (currentRound-1)*shrinkPerRound;
}

function getMousePos(evt){
    const rect = canvas.getBoundingClientRect();
    return {x: evt.clientX - rect.left, y: evt.clientY - rect.top};
}

// Hover no anel inferior (leve)
canvas.addEventListener('mousemove', (e)=>{
    const pos = getMousePos(e);
    const centerX = canvas.width/2;
    const centerY = canvas.height/2 + 80;
    const dx = pos.x - centerX;
    const dy = pos.y - centerY;
    const distance = Math.sqrt(dx*dx + dy*dy);

    if(distance >= largeRadius - largeSliceWidth/2 && distance <= largeRadius + largeSliceWidth/2){
        const angle = Math.atan2(dy, dx);
        const normalizedAngle = angle < 0 ? angle + 2 * Math.PI : angle;
        hoverSlice = Math.floor(normalizedAngle / ((2 * Math.PI) / totalSlices));
    } else {
        hoverSlice = null;
    }
    redraw();
});

// Clique no anel inferior
canvas.addEventListener('click', (e)=>{
    if(hoverSlice===null) return;
    selectedSlice = hoverSlice;
    const centerX = canvas.width/2;
    const centerY = canvas.height/2 + 80;
    if(selectedSlice === openSlice){
        score++;
        showIndicator='V';
    } else {
        showIndicator='X';
    }
    redraw();
    setTimeout(()=>{
        if(currentRound<totalRounds){
            currentRound++;
            updateUpperRing();
            drawTest();
        } else {
            result.textContent = `Teste concluído! Você acertou ${score} de ${totalRounds} rodadas.`;
        }
    }, 800);
});

function redraw(){
    const centerX = canvas.width/2;
    const centerY = canvas.height/2 + 80;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    drawRing(centerX, centerY, largeRadius, largeSliceWidth, null, totalSlices, hoverSlice); // hover leve
    drawUpperRing(centerX, centerY-modelYOffset, smallRadius, smallSliceWidth, openSlice, totalSlices);
    drawIndicator(centerX, centerY);
}


// Inicializa
updateUpperRing();
drawTest();